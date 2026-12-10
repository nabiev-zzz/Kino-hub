import { Module } from "@nestjs/common";
import { PrismaModule } from "../prisma/prisma.module";
import { AdminController } from "./admin.controller";
import { AdminVideoController } from "./admin-video.controller";
import { AdminService } from "./admin.service";
import { AdminKeyGuard } from "./admin.guard";
import { VideoQueueService } from "./video-queue.service";
import { AdminUploadController } from "./admin-upload.controller";
import { StorageUploadService } from "./storage-upload.service";

@Module({
  imports: [PrismaModule],
  controllers: [AdminController, AdminVideoController, AdminUploadController],
  providers: [AdminService, AdminKeyGuard, VideoQueueService, StorageUploadService],
})
export class AdminModule {}
