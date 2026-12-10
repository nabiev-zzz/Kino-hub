import { Worker, Job } from "bullmq";
import IORedis from "ioredis";
import { S3Client, GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { spawn } from "node:child_process";
import { createWriteStream } from "node:fs";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile, statfs } from "node:fs/promises";
import path from "node:path";
import { pipeline } from "node:stream/promises";

type TranscodeJob = { sourceObjectKey: string; outputPrefix: string; assetId: string };
const redisUrl = process.env.REDIS_URL;
const workRoot = path.resolve(process.env.VIDEO_WORK_DIR ?? "/tmp/kinohub");
const bucket = process.env.S3_BUCKET;
if (!redisUrl || !bucket) throw new Error("REDIS_URL and S3_BUCKET are required");
const connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });
const s3 = new S3Client({
  region: process.env.S3_REGION ?? "auto",
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: process.env.S3_FORCE_PATH_STYLE === "true",
  credentials: process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY
    ? { accessKeyId: process.env.S3_ACCESS_KEY_ID, secretAccessKey: process.env.S3_SECRET_ACCESS_KEY }
    : undefined,
});

const profiles = [
  { name: "360p", height: 360, width: 640, bandwidth: 800000 },
  { name: "480p", height: 480, width: 854, bandwidth: 1400000 },
  { name: "720p", height: 720, width: 1280, bandwidth: 2800000 },
  { name: "1080p", height: 1080, width: 1920, bandwidth: 5000000 },
];

function runFfmpeg(args: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.env.FFMPEG_PATH ?? "ffmpeg", args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    child.stderr.on("data", (chunk: Buffer) => { stderr = (stderr + chunk.toString()).slice(-8000); });
    child.once("error", reject);
    child.once("close", (code) => code === 0 ? resolve() : reject(new Error(`FFmpeg exited ${code}: ${stderr}`)));
  });
}

async function uploadTree(localDir: string, prefix: string): Promise<void> {
  for (const entry of await readdir(localDir, { withFileTypes: true })) {
    const localPath = path.join(localDir, entry.name);
    const key = `${prefix}/${entry.name}`;
    if (entry.isDirectory()) {
      await uploadTree(localPath, key);
      continue;
    }
    const body = await readFile(localPath);
    const contentType = entry.name.endsWith(".m3u8") ? "application/vnd.apple.mpegurl" : "video/mp2t";
    await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentType }));
  }
}

async function transcode(job: Job<TranscodeJob>): Promise<void> {
  const { sourceObjectKey, outputPrefix, assetId } = job.data;
  if (!assetId || !sourceObjectKey || !outputPrefix) throw new Error("assetId, sourceObjectKey and outputPrefix are required");
  if (sourceObjectKey.startsWith("/") || sourceObjectKey.split("/").includes("..") ||
      outputPrefix.startsWith("/") || outputPrefix.split("/").includes("..")) {
    throw new Error("Invalid storage object key");
  }

  await mkdir(workRoot, { recursive: true });
  const disk = await statfs(workRoot);\n  const freeBytes = disk.bavail * disk.bsize;\n  const minimumFree = Number(process.env.VIDEO_MIN_FREE_DISK_BYTES ?? 25_000_000_000);\n  const maximumSource = Number(process.env.VIDEO_MAX_SOURCE_BYTES ?? 20 * 1024 * 1024 * 1024);\n  if (!Number.isSafeInteger(minimumFree) || freeBytes < minimumFree) throw new Error(`Insufficient worker disk space: ${freeBytes} bytes free`);\n  const tempDir = await mkdtemp(path.join(workRoot, "job-"));
  const sourcePath = path.join(tempDir, "source");
  const outputDir = path.join(tempDir, "hls");
  try {
    const source = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: sourceObjectKey }));
    if (!source.Body) throw new Error("Source object is empty");\n    if (!source.ContentLength || source.ContentLength > maximumSource) throw new Error("Source file exceeds configured worker limit");\n    if (freeBytes < Math.max(minimumFree, source.ContentLength * 3)) throw new Error("Worker disk must have at least 25 GB free and three times the source file size available");
    await pipeline(source.Body as NodeJS.ReadableStream, createWriteStream(sourcePath));
    await mkdir(outputDir, { recursive: true });

    for (const profile of profiles) {
      const dir = path.join(outputDir, profile.name);
      await mkdir(dir, { recursive: true });
      await runFfmpeg([
        "-y", "-i", sourcePath, "-map", "0:v:0", "-map", "0:a:0?",
        "-vf", `scale=-2:min(${profile.height},ih)`,
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "23",
        "-c:a", "aac", "-b:a", "128k", "-ac", "2",
        "-f", "hls", "-hls_time", "6", "-hls_playlist_type", "vod",
        "-hls_segment_filename", path.join(dir, "segment_%05d.ts"),
        path.join(dir, "index.m3u8"),
      ]);
      await job.updateProgress(Math.round((profiles.indexOf(profile) + 1) / profiles.length * 85));
    }

    const master = ["#EXTM3U", "#EXT-X-VERSION:3"];
    for (const profile of profiles) {
      master.push(`#EXT-X-STREAM-INF:BANDWIDTH=${profile.bandwidth},RESOLUTION=${profile.width}x${profile.height}`);
      master.push(`${profile.name}/index.m3u8`);
    }
    await writeFile(path.join(outputDir, "master.m3u8"), master.join("\n") + "\n", "utf8");
    await uploadTree(outputDir, outputPrefix);
    await job.updateProgress(100);
    console.log(`Uploaded HLS asset ${assetId} to ${outputPrefix}`);
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
}

const worker = new Worker<TranscodeJob>("video-transcode", transcode, {
  connection,
  concurrency: Number(process.env.WORKER_CONCURRENCY ?? 1),
  limiter: { max: 2, duration: 1000 },
});
worker.on("completed", (job) => console.log(`Transcode complete: ${job.id}`));
worker.on("failed", (job, error) => console.error(`Transcode failed: ${job?.id}`, error.message));
console.log("KinoHub video worker is listening on video-transcode queue");
process.once("SIGTERM", async () => { await worker.close(); await connection.quit(); await s3.destroy(); });
process.once("SIGINT", async () => { await worker.close(); await connection.quit(); await s3.destroy(); });
