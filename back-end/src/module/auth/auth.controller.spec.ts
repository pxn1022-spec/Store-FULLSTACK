import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UserService } from '../user/user.service';

jest.mock('./auth.service', () => ({
  AuthService: class AuthService {},
}));
jest.mock('src/guard/local-auth.guard', () => ({
  LocalAuthGuard: class LocalAuthGuard {},
}));

describe('AuthController', () => {
  let controller: AuthController;
  const userService = {
    create: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        { provide: AuthService, useValue: {} },
        { provide: UserService, useValue: userService },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('returns a success message instead of the created user after registration', async () => {
    const userData = {
      username: 'storeuser',
      email: 'user@example.com',
      password: 'StrongPass1!',
      full_name: 'Store User',
      phone: '0912345678',
      gender: 'Male' as const,
      birthday: '1995-05-20',
    };

    userService.create.mockResolvedValue({
      id: 1,
      username: userData.username,
      email: userData.email,
      password: 'hashed-password',
    });

    await expect(controller.create(userData)).resolves.toEqual({
      message: 'Đã đăng ký thành công',
    });
    expect(userService.create).toHaveBeenCalledWith(userData);
  });
});
