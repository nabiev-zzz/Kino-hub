import { Body, Controller, Get, Post, Req, UseGuards } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from "class-validator";
import type { Request } from "express";
import { AuthService } from "./auth.service";
import { JwtAuthGuard } from "./jwt-auth.guard";

class RegisterDto {
  @IsEmail() email!: string;
  @IsString() @MinLength(10) @MaxLength(72) password!: string;
  @IsOptional() @IsString() @MaxLength(60) displayName?: string;
}
class LoginDto {
  @IsEmail() email!: string;
  @IsString() @MinLength(10) @MaxLength(72) password!: string;
}

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post("register")
  register(@Body() body: RegisterDto) {
    return this.auth.register(body);
  }

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post("login")
  login(@Body() body: LoginDto) {
    return this.auth.login(body);
  }

  @UseGuards(JwtAuthGuard)
  @Get("me")
  me(@Req() request: Request & { user: { sub: string } }) {
    return this.auth.me(request.user.sub);
  }
}
