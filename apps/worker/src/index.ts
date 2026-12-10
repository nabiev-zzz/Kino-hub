import { Worker, Job } from "bullmq";
import IORedis from "ioredis";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

type TranscodeJob = { sourcePath: string; outputDir: string; assetId: string };
const redisUrl = process.env.REDIS_URL;
const workRoot = path.resolve(process.env.VIDEO_WORK_DIR ?? "/tmp/kinohub");
if (!redisUrl) throw new Error("REDIS_URL is required");
const connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });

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

async function transcode(job: Job<TranscodeJob>): Promise<void> {
  const { sourcePath, outputDir, assetId } = job.data;
  if (!assetId || !sourcePath || !outputDir) throw new Error("assetId, sourcePath and outputDir are required");
  const target = path.resolve(outputDir);
  if (!target.startsWith(workRoot + path.sep)) throw new Error("outputDir must be inside VIDEO_WORK_DIR");
  await mkdir(target, { recursive: true });

  const completed: string[] = [];
  for (const profile of profiles) {
    const dir = path.join(target, profile.name);
    await mkdir(dir, { recursive: true });
    await runFfmpeg([
      "-y", "-i", sourcePath, "-map", "0:v:0", "-map", "0:a:0?",
      "-vf", `scale=-2:min(\${profile.height},ih)`,
      "-c:v", "libx264", "-preset", "veryfast", "-crf", "23",
      "-c:a", "aac", "-b:a", "128k", "-ac", "2",
      "-f", "hls", "-hls_time", "6", "-hls_playlist_type", "vod",
      "-hls_segment_filename", path.join(dir, "segment_%05d.ts"),
      path.join(dir, "index.m3u8"),
    ]);
    completed.push(profile.name);
    await job.updateProgress(Math.round(completed.length / profiles.length * 90));
  }

  const master = ["#EXTM3U", "#EXT-X-VERSION:3"];
  for (const profile of profiles) {
    master.push(`#EXT-X-STREAM-INF:BANDWIDTH=${profile.bandwidth},RESOLUTION=\${Math.round(profile.height * 16 / 9)}x\${profile.height}`);
    master.push(`${profile.name}/index.m3u8`);
  }
  await writeFile(path.join(target, "master.m3u8"), master.join("\n") + "\n", "utf8");
  await job.updateProgress(100);
}

const worker = new Worker<TranscodeJob>("video-transcode", transcode, {
  connection,
  concurrency: Number(process.env.WORKER_CONCURRENCY ?? 1),
  limiter: { max: 2, duration: 1000 },
});
worker.on("completed", (job) => console.log(`Transcode complete: ${job.id}`));
worker.on("failed", (job, error) => console.error(`Transcode failed: ${job?.id}`, error.message));
console.log("KinoHub video worker is listening on video-transcode queue");
process.once("SIGTERM", async () => { await worker.close(); await connection.quit(); });
process.once("SIGINT", async () => { await worker.close(); await connection.quit(); });
