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
    },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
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

  it('returns a safe registration response without password data', async () => {
    const createdUser = {
      id: 1,
      username: 'storeuser',
      email: 'user@example.com',
      password: 'hashed-password',
      full_name: 'Store User',
      phone: '0912345678',
      gender: 'Male',
      birthday: new Date('1995-05-20'),
      created_at: new Date('2026-01-01'),
      updated_at: new Date('2026-01-01'),
    };
    const { password: _password, ...safeUser } = createdUser;
    prisma.users.create.mockResolvedValue(safeUser);

    const result = await service.create({
      username: createdUser.username,
      email: createdUser.email,
      password: 'StrongPass1!',
      full_name: createdUser.full_name,
      phone: createdUser.phone,
      gender: 'Male',
      birthday: '1995-05-20',
    });

    expect(result).not.toHaveProperty('password');
    expect(prisma.users.create).toHaveBeenCalledWith(
      expect.objectContaining({
        select: {
          id: true,
          username: true,
          email: true,
          full_name: true,
        },
      }),
    );
  });
});
