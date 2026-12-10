import { Module } from "@nestjs/common";
import { AdminModule } from "./admin/admin.module";
import { CatalogModule } from "./catalog/catalog.module";
import { HealthController } from "./health.controller";
import { PrismaModule } from "./prisma/prisma.module";

@Module({
  imports: [PrismaModule, CatalogModule, AdminModule],
  controllers: [HealthController],
})
export class AppModule {}
