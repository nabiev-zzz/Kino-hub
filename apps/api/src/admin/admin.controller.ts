import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from "@nestjs/common";
import { AdminKeyGuard } from "./admin.guard";
import { AdminService } from "./admin.service";

@Controller("admin/movies")
@UseGuards(AdminKeyGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get()
  list(@Query("page") page?: string, @Query("limit") limit?: string, @Query("status") status?: string) {
    return this.adminService.list({
      page: page ? Number(page) : undefined,
      limit: limit ? Number(limit) : undefined,
      status,
    });
  }

  @Post()
  create(@Body() body: Record<string, unknown>) {
    return this.adminService.create(body);
  }

  @Patch(":id")
  update(@Param("id") id: string, @Body() body: Record<string, unknown>) {
    return this.adminService.update(id, body);
  }

  @Post(":id/publish")
  publish(@Param("id") id: string) {
    return this.adminService.publish(id);
  }

  @Post(":id/archive")
  archive(@Param("id") id: string) {
    return this.adminService.archive(id);
  }
}
