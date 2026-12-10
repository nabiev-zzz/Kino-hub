import { BadRequestException, Injectable, NotFoundException, ServiceUnavailableException } from "@nestjs/common";
import { MediaKind, UploadStatus } from "@prisma/client";
import { S3Client, PutObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";
import { extname } from "node:path";
import { PrismaService } from "../prisma/prisma.service";
import { VideoQueueService } from "./video-queue.service";

type UploadInput = { fileName?: string; mimeType?: string; sizeBytes?: number };

const allowedTypes: Record<string, string[]> = {
  "video/mp4": [".mp4", ".m4v"],
  "video/quicktime": [".mov"],
  "video/x-matroska": [".mkv"],
  "video/webm": [".webm"],
  "video/mpeg": [".mpeg", ".mpg"],
  "video/x-msvideo": [".avi"],
};

@Injectable()
export class StorageUploadService {
  private s3?: S3Client;

  constructor(
    private readonly prisma: PrismaService,
    private readonly videoQueue: VideoQueueService,
  ) {}

  private storage() {
    const endpoint = process.env.S3_ENDPOINT;
    const accessKeyId = process.env.S3_ACCESS_KEY_ID;
    const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
    if (!endpoint || !accessKeyId || !secretAccessKey || !process.env.S3_BUCKET) {
      throw new ServiceUnavailableException("Private S3 storage is not configured on the API service");
    }
    if (!this.s3) {
      this.s3 = new S3Client({
        region: process.env.S3_REGION ?? "eu-central-1",
        endpoint,
        forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
        credentials: { accessKeyId, secretAccessKey },
      });
    }
    return { client: this.s3, bucket: process.env.S3_BUCKET };
  }

  async initiate(movieId: string, input: UploadInput) {
    const { client, bucket } = this.storage();
    if (typeof input.fileName !== "string" || !input.fileName.trim() || input.fileName.length > 180) {
      throw new BadRequestException("fileName must be a non-empty string up to 180 characters");
    }
    if (typeof input.mimeType !== "string" || !allowedTypes[input.mimeType]) {
      throw new BadRequestException("Unsupported video MIME type");
    }
    if (!Number.isSafeInteger(input.sizeBytes) || !input.sizeBytes || input.sizeBytes < 1) {
      throw new BadRequestException("sizeBytes must be a positive safe integer");
    }
    const maxBytes = Number(process.env.MAX_VIDEO_UPLOAD_BYTES ?? 50 * 1024 * 1024);
    if (!Number.isSafeInteger(maxBytes) || maxBytes < 1 || input.sizeBytes > Math.min(maxBytes, 5 * 1024 * 1024 * 1024)) {
      throw new BadRequestException("Video exceeds the configured single-request upload limit");
    }
    const movie = await this.prisma.movie.findUnique({ where: { id: movieId }, select: { id: true } });
    if (!movie) throw new NotFoundException("Movie not found");

    const safeName = input.fileName.trim().replace(/[\\/\u0000-\u001f]/g, "_");
    const extension = extname(safeName).toLowerCase();
    if (!allowedTypes[input.mimeType].includes(extension)) {
      throw new BadRequestException("File extension does not match its MIME type");
    }

    const objectKey = `original/movies/${movieId}/${randomUUID()}${extension}`;
    const session = await this.prisma.uploadSession.create({
      data: {
        userId: null,
        movieId,
        objectKey,
        fileName: safeName,
        mimeType: input.mimeType,
        totalBytes: BigInt(input.sizeBytes),
        status: UploadStatus.UPLOADING,
      },
    });
    const uploadUrl = await getSignedUrl(client, new PutObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      ContentType: input.mimeType,
    }), { expiresIn: 900 });

    return {
      uploadSessionId: session.id,
      method: "PUT",
      uploadUrl,
      expiresInSeconds: 900,
      headers: { "Content-Type": input.mimeType },
      maxBytes,
    };
  }

  async complete(uploadId: string) {
    const { client, bucket } = this.storage();
    const session = await this.prisma.uploadSession.findUnique({ where: { id: uploadId } });
    if (!session) throw new NotFoundException("Upload session not found");
    if (!session.movieId) throw new BadRequestException("Upload session is not linked to a movie");

    if (session.status === UploadStatus.COMPLETED) {
      const asset = await this.prisma.mediaAsset.findFirst({ where: { objectKey: session.objectKey } });
      if (!asset) throw new NotFoundException("Completed upload has no media asset record");
      let job = await this.prisma.videoJob.findFirst({ where: { uploadSessionId: session.id } });
      if (!job) {
        const queued = await this.videoQueue.enqueueMovie(session.movieId, asset.id, session.id);
        return { uploadSessionId: session.id, mediaAssetId: asset.id, videoJobId: queued.videoJobId, status: "UPLOADED_AND_QUEUED" };
      }
      return { uploadSessionId: session.id, mediaAssetId: asset.id, videoJobId: job.id, status: job.status };
    }
    if (session.status !== UploadStatus.UPLOADING) {
      throw new BadRequestException("Upload session is not in an uploadable state");
    }

    let head;
    try {
      head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: session.objectKey }));
    } catch {
      throw new BadRequestException("Uploaded object was not found in private storage");
    }
    if (head.ContentLength !== Number(session.totalBytes) || head.ContentType !== session.mimeType) {
      throw new BadRequestException("Uploaded file size or MIME type does not match the upload session");
    }

    const asset = await this.prisma.$transaction(async (tx) => {
      const created = await tx.mediaAsset.create({
        data: {
          movieId: session.movieId!,
          kind: MediaKind.VIDEO,
          url: `storage://${bucket}/${session.objectKey}`,
          objectKey: session.objectKey,
          mimeType: session.mimeType,
          sizeBytes: session.totalBytes,
          isPrimary: true,
        },
      });
      await tx.uploadSession.update({
        where: { id: session.id },
        data: { status: UploadStatus.COMPLETED },
      });
      return created;
    });

    const queued = await this.videoQueue.enqueueMovie(session.movieId, asset.id, session.id);
    return {
      uploadSessionId: session.id,
      mediaAssetId: asset.id,
      videoJobId: queued.videoJobId,
      status: "UPLOADED_AND_QUEUED",
    };
  }
}
