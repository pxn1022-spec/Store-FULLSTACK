import {
  Controller,
  Get,
  NotFoundException,
  Req,
} from '@nestjs/common';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('me')
  async getMe(@Req() req: { user: { userId: number } }) {
    const profile = await this.userService.findProfileById(req.user.userId);
    if (!profile) {
      throw new NotFoundException('Không tìm thấy thông tin người dùng.');
    }
    return profile;
  }
}
