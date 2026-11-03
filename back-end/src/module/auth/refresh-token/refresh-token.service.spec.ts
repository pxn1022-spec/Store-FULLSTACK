import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from 'src/prisma.service';
import { RefreshTokenService } from './refresh-token.service';

jest.mock('src/prisma.service', () => ({
  PrismaService: class PrismaService {},
}));

describe('RefreshTokenService', () => {
  let service: RefreshTokenService;
  const tx = {
    refresh_tokens: {
      updateMany: jest.fn(),
      create: jest.fn(),
    },
  };
  const prisma = {
    refresh_tokens: {
      updateMany: jest.fn(),
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      deleteMany: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    prisma.$transaction.mockImplementation(
      (callback: (transaction: typeof tx) => Promise<boolean>) =>
        callback(tx),
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RefreshTokenService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<RefreshTokenService>(RefreshTokenService);
  });

  it('creates a replacement only after atomically revoking the active token', async () => {
    tx.refresh_tokens.updateMany.mockResolvedValue({ count: 1 });
    tx.refresh_tokens.create.mockResolvedValue({});
    const expiresAt = new Date('2027-01-01T00:00:00.000Z');

    const rotated = await service.rotate(
      12,
      34,
      'old-refresh-token',
      'new-refresh-token',
      expiresAt,
    );

    expect(rotated).toBe(true);
    expect(tx.refresh_tokens.updateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          id: 12,
          user_id: 34,
          revoked_at: null,
        }),
        data: { revoked_at: expect.any(Date) },
      }),
    );
    expect(tx.refresh_tokens.create).toHaveBeenCalledWith({
      data: {
        user_id: 34,
        token_hash: service.hashToken('new-refresh-token'),
        expires_at: expiresAt,
      },
    });
  });

  it('does not create a replacement if the old token was already consumed', async () => {
    tx.refresh_tokens.updateMany.mockResolvedValue({ count: 0 });

    const rotated = await service.rotate(
      12,
      34,
      'old-refresh-token',
      'new-refresh-token',
      new Date('2027-01-01T00:00:00.000Z'),
    );

    expect(rotated).toBe(false);
    expect(tx.refresh_tokens.create).not.toHaveBeenCalled();
  });
});
