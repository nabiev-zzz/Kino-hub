import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { AdminModule } from "./admin/admin.module";
import { AuthModule } from "./auth/auth.module";
import { CatalogModule } from "./catalog/catalog.module";
import { HealthController } from "./health.controller";
import { PrismaModule } from "./prisma/prisma.module";

@Module({
  imports: [
    PrismaModule,
    JwtModule.register({ secret: process.env.JWT_ACCESS_SECRET || "local-only-change-this-secret", signOptions: { expiresIn: 900 } }),
    AuthModule,
    CatalogModule,
    AdminModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
