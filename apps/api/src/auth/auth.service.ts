import { ConflictException, Injectable, UnauthorizedException, ForbiddenException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { UserRole } from "@prisma/client";
import { compare, hash } from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}

  async register(input: { email: string; password: string; displayName?: string }) {
    const email = input.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email }, select: { id: true } });
    if (existing) throw new ConflictException("Bu elektron pochta allaqachon ro‘yxatdan o‘tgan");
    const passwordHash = await hash(input.password, 12);
    const user = await this.prisma.user.create({
      data: { email, passwordHash, displayName: input.displayName?.trim() || null, role: UserRole.USER },
      select: { id: true, email: true, displayName: true, role: true, createdAt: true },
    });
    return this.issueToken(user);
  }

  async login(input: { email: string; password: string }) {
    const user = await this.prisma.user.findUnique({ where: { email: input.email.trim().toLowerCase() } });
    if (!user?.passwordHash || !(await compare(input.password, user.passwordHash))) {
      throw new UnauthorizedException("Elektron pochta yoki parol noto‘g‘ri");
    }
    if (user.isBlocked) throw new ForbiddenException("Hisobingiz vaqtincha bloklangan");
    const safeUser = { id: user.id, email: user.email, displayName: user.displayName, role: user.role, createdAt: user.createdAt };
    return this.issueToken(safeUser);
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, displayName: true, role: true, createdAt: true, isBlocked: true },
    });
    if (!user || user.isBlocked) throw new UnauthorizedException("Hisob topilmadi yoki bloklangan");
    return user;
  }

  private async issueToken(user: { id: string; email: string | null; displayName: string | null; role: UserRole; createdAt: Date }) {
    const accessToken = await this.jwt.signAsync({ sub: user.id, role: user.role });
    return { accessToken, tokenType: "Bearer", expiresIn: 900, user };
  }
}
