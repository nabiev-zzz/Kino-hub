import { Controller, Get, NotFoundException, Param, UseGuards } from "@nestjs/common";
import { AdminKeyGuard } from "./admin.guard";
import { VideoQueueService } from "./video-queue.service";

@Controller("admin/video-jobs")
@UseGuards(AdminKeyGuard)
export class AdminVideoController {
  constructor(private readonly videoQueue: VideoQueueService) {}

  @Get(":id")
  async getStatus(@Param("id") id: string) {
    const status = await this.videoQueue.getJobStatus(id);
    if (!status) throw new NotFoundException("Video job not found");
    return status;
  }
}
