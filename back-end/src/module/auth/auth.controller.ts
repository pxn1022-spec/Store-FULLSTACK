import { Body, Controller, Post, Req, Res, UseGuards } from '@nestjs/common';

import { AuthService } from './auth.service';
import { CreateUserDto } from '../user/dto/create-user.dto';
import { UserService } from '../user/user.service';
import { LocalAuthGuard } from 'src/guard/local-auth.guard';
import { Public } from 'src/decorator/metadata';

import type { Request, Response } from 'express';
@Controller()
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly userService: UserService,
  ) {}

  @UseGuards(LocalAuthGuard)
  @Public()
  @Post('login')
  login(@Req() req, @Res({ passthrough: true }) response: Response) {
    return this.authService.login(req.user, response);
  }
  @Public()
  @Post('register')
  async create(@Body() userData: CreateUserDto) {
    await this.userService.create(userData);
    return { message: 'Đã đăng ký thành công' };
  }
  @Public()
  @Post('refresh')
  refresh(@Req() req: Request, @Res({ passthrough: true }) response: Response) {
    const refreshToken = req.cookies?.refresh_token;

    return this.authService.refresh(refreshToken, response);
  }
  @Public()
  @Post('logout')
  async logout(@Req() request: Request, @Res() response: Response) {
    const refreshToken = request.cookies?.refresh_token;

    if (refreshToken) {
      await this.authService.logout(refreshToken);
    }

    response.clearCookie('refresh_token', {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      path: '/',
    });

    return response.json({
      message: 'Logout successful',
    });
  }
}
