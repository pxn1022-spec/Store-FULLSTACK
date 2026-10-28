import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from '../user/user.service';
import { JwtService } from '@nestjs/jwt';
import { login } from 'types/login.type';
import * as crypto from 'crypto';
import { Response } from 'express';
import { RefreshTokenService } from './refresh-token/refresh-token.service';
import type { StringValue } from 'ms';
import { ConfigService } from '@nestjs/config';
import { parseDurationToMs } from 'src/util/util';
@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly refreshTokenService: RefreshTokenService,
    private readonly configService: ConfigService,
  ) {}
  private getTokenConfig() {
    return {
      accessExpire: this.configService.getOrThrow<string>('JWT_EXPIRE'),
      refreshExpire:
        this.configService.getOrThrow<string>('JWT_REFRESH_EXPIRE'),
    };
  }
  async login(user: login, response: Response) {
    const { refreshExpire, accessExpire } = this.getTokenConfig();
    const payload = {
      sub: user.id,
      username: user.username,
    };
    // tạo Refresh token
    const refreshToken = crypto.randomBytes(64).toString('hex');
    // Refresh token sống bao nhiêu  ngày

    const expiresInMs = parseDurationToMs(refreshExpire);
    const expiresAt = new Date(Date.now() + expiresInMs);

    // Lưu hash vào DB
    await this.refreshTokenService.create(user.id, refreshToken, expiresAt);

    // Lưu token thật vào HttpOnly Cookie
    response.cookie('refresh_token', refreshToken, {
      httpOnly: true, // JavaScript không đọc được cookie
      secure: false, // localhost
      sameSite: 'lax',
      path: '/',
      maxAge: expiresInMs,
    });
    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: accessExpire as StringValue,
    });

    return {
      full_name: user.full_name,
      access_token: accessToken,
    };
  }
  // Xác thưc người dùng
  async validateUser(username: string, pass: string): Promise<any> {
    const user = await this.userService.findByUsername(username);
    if (!user) {
      return null;
    }
    const isMatch = await this.userService.checkUser(pass, user?.password);
    if (!isMatch) {
      return null;
    }

    if (user && isMatch) {
      const { password, ...result } = user; //loại bỏ password ra khỏi result
      return result;
    }
    return null;
  }
  // refresh token khi f5 trình duyệt
  async refresh(refreshToken: string, response: Response) {
    const { refreshExpire, accessExpire } = this.getTokenConfig();

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token không tồn tại');
    }
    // Tìm token trong DB
    const token = await this.refreshTokenService.find(refreshToken);

    if (!token) {
      throw new UnauthorizedException('Refresh token không hợp lệ');
    }

    // Token đã bị revoke
    if (token.revoked_at) {
      throw new UnauthorizedException('Refresh token đã bị thu hồi');
    }

    // Token hết hạn
    if (token.expires_at < new Date()) {
      throw new UnauthorizedException('Refresh token đã hết hạn');
    }
    // =================================================
    //  Tạo refresh token mới
    // =================================================

    const newRefreshToken = crypto.randomBytes(64).toString('hex');

    // Thời gian sống refresh token mới
    const refreshExpiresInMs = parseDurationToMs(refreshExpire);

    const newExpiresAt = new Date(Date.now() + refreshExpiresInMs);
    const user = await this.userService.findById(token.user_id);

    if (!user) {
      throw new UnauthorizedException('User không tồn tại');
    }
    // 5. Revoke refresh token cũ (thu hồi)
    await this.refreshTokenService.revoke(token.id);

    // 6. Lưu refresh token mới vào DB
    await this.refreshTokenService.create(
      token.user_id,
      newRefreshToken,
      newExpiresAt,
    );

    // 7. Ghi refresh token mới vào Cookie
    response.cookie('refresh_token', newRefreshToken, {
      httpOnly: true,
      secure: false, // localhost
      sameSite: 'lax',
      path: '/',
      maxAge: refreshExpiresInMs,
    });
    // =================================================
    //  Tạo Access Token mới
    // =================================================

    const payload = {
      sub: user.id,
      username: user.username,
    };

    const accessToken = await this.jwtService.signAsync(payload, {
      expiresIn: accessExpire as StringValue,
    });

    return {
      full_name: user.full_name,
      access_token: accessToken,
    };
  }
  // Xoá logout token
  async logout(refreshToken: string) {
    await this.refreshTokenService.logoutToken(refreshToken);
  }
}
