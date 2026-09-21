import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthService } from 'src/module/auth/auth.service';
import { ConfigService } from '@nestjs/config';
import { jwtPayload } from '../../types/login.type';
// import { UserService } from 'src/module/users/users.service';
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly authService: AuthService,
    configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        configService.get<string>('JWT_SECRET') || 'defaultSecretKey',
    });
  }
  // giải mã jwt và xem keysecret đúng ko!!

  validate(payload: jwtPayload) {
    return { userId: payload.sub, username: payload.username };
  }
  // validate này để kiểm tra các req FE gửi sau hợp lệ hay ko!!
}
