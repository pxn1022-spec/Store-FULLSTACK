import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { UserModule } from '../user/user.module';
import { ConfigService } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from '../../passport/jwt.stratery';
import { LocalStrategy } from 'src/passport/local.stratery';
import { RefreshTokenService } from './refresh-token/refresh-token.service';
import { PrismaService } from 'src/prisma.service';

@Module({
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy,
    LocalStrategy,
    RefreshTokenService,
    PrismaService,
  ],
  imports: [
    UserModule,
    PassportModule,

    JwtModule.registerAsync({
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        // signOptions: { expiresIn: '60s' }, đã set ở file.env >> cho Access Token
      }),
      inject: [ConfigService],
    }),
  ],
})
export class AuthModule {}
