import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule } from '@nestjs/config';
import { LaptopsModule } from './module/laptops/laptops.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    LaptopsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
