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

  async rotate(
    id: number,
    userId: number,
    currentToken: string,
    newToken: string,
    expiresAt: Date,
  ): Promise<boolean> {
    const now = new Date();

    return this.prisma.$transaction(async (tx) => {
      const revoked = await tx.refresh_tokens.updateMany({
        where: {
          id,
          user_id: userId,
          token_hash: this.hashToken(currentToken),
          revoked_at: null,
          expires_at: { gt: now },
        },
        data: { revoked_at: now },
      });

      if (revoked.count !== 1) {
        return false;
      } //revoked.count === 1 giúp chặn tình huống hai request cùng dùng một token cũ

      await tx.refresh_tokens.create({
        data: {
          user_id: userId,
          token_hash: this.hashToken(newToken),
          expires_at: expiresAt,
        },
      });

      return true;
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
