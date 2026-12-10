import { Body, Controller, Param, ParseIntPipe, Post, UseGuards } from "@nestjs/common";
import { AdminKeyGuard } from "./admin.guard";
import { StorageUploadService } from "./storage-upload.service";

@Controller("admin")
@UseGuards(AdminKeyGuard)
export class AdminUploadController {
  constructor(private readonly uploads: StorageUploadService) {}

  @Post("movies/:movieId/uploads")
  initiate(@Param("movieId") movieId: string, @Body() body: {
    fileName?: string; mimeType?: string; sizeBytes?: number;
  }) {
    return this.uploads.initiate(movieId, body ?? {});
  }

  @Post("uploads/:uploadId/parts/:partNumber/url")
  createPartUrl(
    @Param("uploadId") uploadId: string,
    @Param("partNumber", ParseIntPipe) partNumber: number,
  ) {
    return this.uploads.createPartUrl(uploadId, partNumber);
  }

  @Post("uploads/:uploadId/complete")
  complete(@Param("uploadId") uploadId: string) {
    return this.uploads.complete(uploadId);
  }

  @Post("uploads/:uploadId/abort")
  abort(@Param("uploadId") uploadId: string) {
    return this.uploads.abort(uploadId);
  }
}
