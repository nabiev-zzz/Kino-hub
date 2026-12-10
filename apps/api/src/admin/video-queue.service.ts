import { BadRequestException, Injectable, OnModuleDestroy, OnModuleInit, ServiceUnavailableException } from "@nestjs/common";
import { MediaKind, VideoJobStatus } from "@prisma/client";
import { Queue, QueueEvents } from "bullmq";
import IORedis from "ioredis";
import { PrismaService } from "../prisma/prisma.service";

type VideoTranscodePayload = { assetId: string; sourceObjectKey: string; outputPrefix: string };

@Injectable()
export class VideoQueueService implements OnModuleInit, OnModuleDestroy {
  private connection?: IORedis;
  private queue?: Queue<VideoTranscodePayload>;
  private events?: QueueEvents;
  private readonly enabled = process.env.VIDEO_TRANSCODE_ENABLED === "true";

  constructor(private readonly prisma: PrismaService) {}

  async onModuleInit(): Promise<void> {
    if (!this.enabled) {
      console.log("Video transcoding is disabled; uploads will remain as original MP4 files.");
      return;
    }
    const redisUrl = process.env.REDIS_URL;
    if (!redisUrl) throw new Error("REDIS_URL is required for video processing");
    this.connection = new IORedis(redisUrl, { maxRetriesPerRequest: null });
    this.queue = new Queue<VideoTranscodePayload>("video-transcode", { connection: this.connection });
    this.events = new QueueEvents("video-transcode", { connection: this.connection });
    this.events.on("active", ({ jobId }) => { void this.updateStatus(jobId, VideoJobStatus.PROCESSING); });
    this.events.on("completed", ({ jobId }) => { void this.updateStatus(jobId, VideoJobStatus.COMPLETED, 100); });
    this.events.on("failed", ({ jobId, failedReason }) => { void this.updateStatus(jobId, VideoJobStatus.FAILED, undefined, failedReason); });
    this.events.on("progress", ({ jobId, data }) => {
      const progress = typeof data === "number" ? Math.max(0, Math.min(100, Math.round(data))) : undefined;
      if (progress !== undefined) void this.prisma.videoJob.updateMany({ where: { id: jobId }, data: { progress } });
    });
    await Promise.all([this.queue.waitUntilReady(), this.events.waitUntilReady()]);
  }

  async onModuleDestroy(): Promise<void> {
    await this.events?.close();
    await this.queue?.close();
    await this.connection?.quit();
  }

  private async updateStatus(id: string, status: VideoJobStatus, progress?: number, errorMessage?: string) {
    try {
      await this.prisma.videoJob.updateMany({
        where: { id },
        data: {
          status,
          ...(progress === undefined ? {} : { progress }),
          ...(errorMessage === undefined ? {} : { errorMessage: errorMessage.slice(0, 4000) }),
        },
      });
    } catch (error) {
      console.error("Failed to synchronize video job status", id, error);
    }
  }
  async enqueueMovie(movieId: string, mediaAssetId: string, uploadSessionId?: string) {
    if (!this.enabled) throw new ServiceUnavailableException("Video transcoding is disabled in the current storage mode");
    if (!mediaAssetId) throw new BadRequestException("mediaAssetId is required");
    const asset = await this.prisma.mediaAsset.findFirst({
      where: { id: mediaAssetId, movieId, kind: MediaKind.VIDEO, objectKey: { not: null } },
      select: { id: true, objectKey: true },
    });
    if (!asset?.objectKey) {
      throw new BadRequestException("A source VIDEO asset with a private objectKey was not found for this movie");
    }
    if (!this.queue) throw new Error("Video queue is not ready");

    const record = await this.prisma.videoJob.create({
      data: { movieId, uploadSessionId, status: VideoJobStatus.QUEUED },
    });
    try {
      await this.queue.add("transcode", {
        assetId: asset.id,
        sourceObjectKey: asset.objectKey,
        outputPrefix: `hls/${asset.id}`,
      }, {
        jobId: record.id,
        attempts: 3,
        backoff: { type: "exponential", delay: 5000 },
        removeOnComplete: { age: 86400, count: 1000 },
        removeOnFail: { age: 604800, count: 5000 },
      });
      return { videoJobId: record.id, queue: "video-transcode", status: "QUEUED" };
    } catch (error) {
      await this.prisma.videoJob.update({
        where: { id: record.id },
        data: { status: VideoJobStatus.FAILED, errorMessage: "Could not enqueue video processing job" },
      });
      throw error;
    }
  }

  async getJobStatus(id: string) {
    const record = await this.prisma.videoJob.findUnique({ where: { id } });
    if (!record) return null;
    const job = await this.queue?.getJob(id);
    return {
      id: record.id,
      status: record.status,
      queueState: job ? await job.getState() : record.status.toLowerCase(),
      progress: job?.progress ?? record.progress,
      failedReason: job?.failedReason ?? record.errorMessage,
    };
  }
}
