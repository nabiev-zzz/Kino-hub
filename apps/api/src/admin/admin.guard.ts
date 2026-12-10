import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { timingSafeEqual } from "node:crypto";

@Injectable()
export class AdminKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const configuredKey = process.env.ADMIN_API_KEY;
    const request = context.switchToHttp().getRequest<{ headers: Record<string, string | string[] | undefined> }>();
    const supplied = request.headers["x-admin-key"];
    const suppliedKey = Array.isArray(supplied) ? supplied[0] : supplied;

    if (!configuredKey || configuredKey.length < 32 || !suppliedKey) {
      throw new UnauthorizedException("Admin access is not configured with a sufficiently strong key");
    }

    const expected = Buffer.from(configuredKey);
    const actual = Buffer.from(suppliedKey);
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
      throw new UnauthorizedException("Invalid admin credentials");
    }
    return true;
  }
}
