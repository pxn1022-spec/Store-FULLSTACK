import { Test, TestingModule } from '@nestjs/testing';
import { UserService } from './user.service';
import { PrismaService } from 'src/prisma.service';

jest.mock('src/prisma.service', () => ({
  PrismaService: class PrismaService {},
}));

describe('UserService', () => {
  let service: UserService;
  const prisma = {
    users: {
      create: jest.fn(),
      findFirst: jest.fn(),
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    prisma.users.findFirst.mockResolvedValue(null);
    prisma.users.findUnique.mockResolvedValue(null);
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('creates a user without returning database fields', async () => {
    prisma.users.create.mockResolvedValue({
      id: 1,
      password: 'hashed-password',
    });

    const result = await service.create({
      username: 'storeuser',
      email: 'user@example.com',
      password: 'StrongPass1!',
      full_name: 'Store User',
      phone: '0912345678',
      gender: 'Male',
      birthday: '1995-05-20',
    });

    expect(result).toBeUndefined();
    expect(prisma.users.create).toHaveBeenCalledWith(
      expect.objectContaining({
        select: { id: true },
      }),
    );
  });
});
