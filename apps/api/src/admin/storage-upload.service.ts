import { BadRequestException, Injectable, NotFoundException, ServiceUnavailableException } from "@nestjs/common";
import { MediaKind, UploadStatus } from "@prisma/client";
import {
  S3Client, CreateMultipartUploadCommand, UploadPartCommand, ListPartsCommand,
  CompleteMultipartUploadCommand, AbortMultipartUploadCommand, HeadObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { randomUUID } from "node:crypto";
import { extname } from "node:path";
import { PrismaService } from "../prisma/prisma.service";
import { VideoQueueService } from "./video-queue.service";

type UploadInput = { fileName?: string; mimeType?: string; sizeBytes?: number };
const allowedTypes: Record<string, string[]> = {
  "video/mp4": [".mp4", ".m4v"], "video/quicktime": [".mov"],
  "video/x-matroska": [".mkv"], "video/webm": [".webm"],
  "video/mpeg": [".mpeg", ".mpg"], "video/x-msvideo": [".avi"],
};
const MiB = 1024 * 1024;
const PART_SIZE = 64 * MiB;
const MIN_PART_SIZE = 5 * MiB;
const DEFAULT_MAX_BYTES = 20 * 1024 * 1024 * 1024;

@Injectable()
export class StorageUploadService {
  private s3?: S3Client;
  constructor(private readonly prisma: PrismaService, private readonly videoQueue: VideoQueueService) {}

  private storage() {
    const endpoint = process.env.S3_ENDPOINT;
    const accessKeyId = process.env.S3_ACCESS_KEY_ID;
    const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
    const bucket = process.env.S3_BUCKET;
    if (!endpoint || !accessKeyId || !secretAccessKey || !bucket) {
      throw new ServiceUnavailableException("Private S3 storage is not configured on the API service");
    }
    if (!this.s3) this.s3 = new S3Client({
      region: process.env.S3_REGION ?? "eu-central-1",
      endpoint,
      forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
      credentials: { accessKeyId, secretAccessKey },
    });
    return { client: this.s3, bucket };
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
    const maxBytes = Number(process.env.MAX_VIDEO_UPLOAD_BYTES ?? DEFAULT_MAX_BYTES);
    if (!Number.isSafeInteger(maxBytes) || maxBytes < 5 * 1024 * 1024 * 1024 || input.sizeBytes > maxBytes) {
      throw new BadRequestException("Video exceeds the configured upload limit; maximum must be at least 5 GiB");
    }
    const movie = await this.prisma.movie.findUnique({ where: { id: movieId }, select: { id: true } });
    if (!movie) throw new NotFoundException("Movie not found");
    const safeName = input.fileName.trim().replace(/[\\/\u0000-\u001f]/g, "_");
    const extension = extname(safeName).toLowerCase();
    if (!allowedTypes[input.mimeType].includes(extension)) throw new BadRequestException("File extension does not match its MIME type");

    const objectKey = `original/movies/${movieId}/${randomUUID()}${extension}`;
    const created = await client.send(new CreateMultipartUploadCommand({
      Bucket: bucket, Key: objectKey, ContentType: input.mimeType,
      Metadata: { "kinohub-upload": "multipart-v1" },
    }));
    if (!created.UploadId) throw new ServiceUnavailableException("Storage did not return a multipart upload ID");

    try {
      const session = await this.prisma.uploadSession.create({
        data: {
          userId: null, movieId, objectKey, uploadId: created.UploadId,
          fileName: safeName, mimeType: input.mimeType,
          totalBytes: BigInt(input.sizeBytes), status: UploadStatus.UPLOADING,
        },
      });
      return {
        uploadSessionId: session.id,
        uploadId: session.uploadId,
        method: "S3_MULTIPART",
        partSizeBytes: PART_SIZE,
        partCount: Math.ceil(input.sizeBytes / PART_SIZE),
        maxBytes,
        minimumSupportedFileSizeBytes: 5 * 1024 * 1024 * 1024,
        partUrlEndpoint: `/api/v1/admin/uploads/${session.id}/parts/{partNumber}/url`,
        completeEndpoint: `/api/v1/admin/uploads/${session.id}/complete`,
        abortEndpoint: `/api/v1/admin/uploads/${session.id}/abort`,
      };
    } catch (error) {
      await client.send(new AbortMultipartUploadCommand({ Bucket: bucket, Key: objectKey, UploadId: created.UploadId })).catch(() => undefined);
      throw error;
    }
  }

  async createPartUrl(uploadSessionId: string, partNumber: number) {
    const { client, bucket } = this.storage();
    if (!Number.isInteger(partNumber) || partNumber < 1 || partNumber > 10000) {
      throw new BadRequestException("partNumber must be between 1 and 10000");
    }
    const session = await this.prisma.uploadSession.findUnique({ where: { id: uploadSessionId } });
    if (!session) throw new NotFoundException("Upload session not found");
    if (session.status !== UploadStatus.UPLOADING || !session.uploadId) throw new BadRequestException("Upload session is not active");
    const partCount = Math.ceil(Number(session.totalBytes) / PART_SIZE);
    if (partNumber > partCount) throw new BadRequestException("partNumber exceeds expected part count");
    const url = await getSignedUrl(client, new UploadPartCommand({
      Bucket: bucket, Key: session.objectKey, UploadId: session.uploadId, PartNumber: partNumber,
    }), { expiresIn: 3600 });
    return { partNumber, uploadUrl: url, expiresInSeconds: 3600 };
  }

  async complete(uploadSessionId: string) {
    const { client, bucket } = this.storage();
    const session = await this.prisma.uploadSession.findUnique({ where: { id: uploadSessionId } });
    if (!session) throw new NotFoundException("Upload session not found");
    if (!session.movieId) throw new BadRequestException("Upload session is not linked to a movie");

    if (session.status === UploadStatus.COMPLETED) {
      const asset = await this.prisma.mediaAsset.findFirst({ where: { objectKey: session.objectKey } });
      if (!asset) throw new NotFoundException("Completed upload has no media asset record");
      const job = await this.prisma.videoJob.findFirst({ where: { uploadSessionId: session.id } });
      if (!job) {
        if (process.env.VIDEO_TRANSCODE_ENABLED !== "true") {
          return { uploadSessionId: session.id, mediaAssetId: asset.id, status: "UPLOADED_ORIGINAL_ONLY" };
        }
        const queued = await this.videoQueue.enqueueMovie(session.movieId, asset.id, session.id);
        return { uploadSessionId: session.id, mediaAssetId: asset.id, videoJobId: queued.videoJobId, status: "UPLOADED_AND_QUEUED" };
      }
      return { uploadSessionId: session.id, mediaAssetId: asset.id, videoJobId: job.id, status: job.status };
    }
    if (session.status !== UploadStatus.UPLOADING || !session.uploadId) throw new BadRequestException("Upload session is not active");

    let head;
    try {
      head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: session.objectKey }));
    } catch {
      head = undefined;
    }
    if (!head) {
      const parts: { PartNumber: number; ETag: string }[] = [];
      let marker: string | undefined;
      let totalBytes = 0;
      do {
        const listed = await client.send(new ListPartsCommand({
          Bucket: bucket, Key: session.objectKey, UploadId: session.uploadId,
          PartNumberMarker: marker,
        }));
        for (const part of listed.Parts ?? []) {
          if (!part.PartNumber || !part.ETag || part.Size === undefined) continue;
          parts.push({ PartNumber: part.PartNumber, ETag: part.ETag });
          totalBytes += part.Size;
          if (part.PartNumber < Math.ceil(Number(session.totalBytes) / PART_SIZE) && part.Size < MIN_PART_SIZE) {
            throw new BadRequestException("Multipart part is smaller than 5 MiB");
          }
        }
        marker = listed.IsTruncated ? listed.NextPartNumberMarker : undefined;
      } while (marker !== undefined);

      const expectedParts = Math.ceil(Number(session.totalBytes) / PART_SIZE);
      parts.sort((a, b) => a.PartNumber - b.PartNumber);
      if (parts.length !== expectedParts || parts.some((part, index) => part.PartNumber !== index + 1) ||
          totalBytes !== Number(session.totalBytes)) {
        throw new BadRequestException("Not all upload parts are present or the total file size does not match");
      }
      await client.send(new CompleteMultipartUploadCommand({
        Bucket: bucket, Key: session.objectKey, UploadId: session.uploadId,
        MultipartUpload: { Parts: parts },
      }));
      head = await client.send(new HeadObjectCommand({ Bucket: bucket, Key: session.objectKey }));
    }
    if (head.ContentLength !== Number(session.totalBytes) || head.ContentType !== session.mimeType) {
      throw new BadRequestException("Completed object size or MIME type does not match the upload session");
    }

    const asset = await this.prisma.$transaction(async (tx) => {
      const created = await tx.mediaAsset.create({
        data: {
          movieId: session.movieId!, kind: MediaKind.VIDEO,
          url: `storage://${bucket}/${session.objectKey}`, objectKey: session.objectKey,
          mimeType: session.mimeType, sizeBytes: session.totalBytes, isPrimary: true,
        },
      });
      await tx.uploadSession.update({ where: { id: session.id }, data: { status: UploadStatus.COMPLETED } });
      return created;
    });
    if (process.env.VIDEO_TRANSCODE_ENABLED !== "true") {
      return { uploadSessionId: session.id, mediaAssetId: asset.id, status: "UPLOADED_ORIGINAL_ONLY" };
    }
    const queued = await this.videoQueue.enqueueMovie(session.movieId, asset.id, session.id);
    return { uploadSessionId: session.id, mediaAssetId: asset.id, videoJobId: queued.videoJobId, status: "UPLOADED_AND_QUEUED" };
  }

  async abort(uploadSessionId: string) {
    const { client, bucket } = this.storage();
    const session = await this.prisma.uploadSession.findUnique({ where: { id: uploadSessionId } });
    if (!session) throw new NotFoundException("Upload session not found");
    if (session.status === UploadStatus.COMPLETED) throw new BadRequestException("Completed uploads cannot be aborted");
    if (session.uploadId) await client.send(new AbortMultipartUploadCommand({
      Bucket: bucket, Key: session.objectKey, UploadId: session.uploadId,
    }));
    await this.prisma.uploadSession.update({ where: { id: session.id }, data: { status: UploadStatus.FAILED } });
    return { uploadSessionId: session.id, status: "ABORTED" };
  }
}
