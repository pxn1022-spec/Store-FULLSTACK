import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import * as crypto from 'crypto';

@Injectable()
export class RefreshTokenService {
  constructor(private prisma: PrismaService) {}
  // Hash refresh token trước khi lưu DB
  hashToken(token: string) {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  // Lưu refresh token vào DB
  async create(userId: number, refreshToken: string, expiresAt: Date) {
    const tokenHash = this.hashToken(refreshToken);

    return await this.prisma.refresh_tokens.create({
      data: {
        user_id: userId,
        token_hash: tokenHash,
        expires_at: expiresAt,
      },
    });
  }

  // Tìm refresh token
  async find(refreshToken: string) {
    const tokenHash = await this.hashToken(refreshToken);

    return this.prisma.refresh_tokens.findUnique({
      where: {
        token_hash: tokenHash,
      },
    });
  }

  // Thu hồi token
  async revoke(id: number) {
    return await this.prisma.refresh_tokens.update({
      where: {
        id: id,
      },
      data: {
        revoked_at: new Date(),
      },
    });
  }
  //delete token
  async logoutToken(refreshToken: string) {
    const tokenHash = this.hashToken(refreshToken);

    await this.prisma.refresh_tokens.deleteMany({
      where: {
        token_hash: tokenHash,
      },
    });
  }
}
