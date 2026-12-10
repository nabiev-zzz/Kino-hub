import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import type { Request } from "express";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: { sub: string; role: string } }>();
    const header = request.headers.authorization;
    if (!header?.startsWith("Bearer ")) throw new UnauthorizedException("Kirish tokeni talab qilinadi");
    try {
      request.user = await this.jwt.verifyAsync<{ sub: string; role: string }>(header.slice(7));
      return Boolean(request.user.sub);
    } catch {
      throw new UnauthorizedException("Kirish tokeni yaroqsiz yoki muddati tugagan");
    }
  }
}
