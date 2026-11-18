import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Req,
} from '@nestjs/common';
import { Public } from 'src/decorator/metadata';
import { CreateOrderDto } from './dto/create-order.dto';
import { PreviewOrderDto } from './dto/preview-order.dto';
import { OrdersService } from './orders.service';

interface AuthenticatedRequest {
  user: { userId: number; username: string };
}

@Controller()
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Public()
  @Get('payment-methods')
  getPaymentMethods() {
    return this.ordersService.getPaymentMethods();
  }

  @Post('orders/preview')
  previewOrder(
    @Req() req: AuthenticatedRequest,
    @Body() dto: PreviewOrderDto,
  ) {
    return this.ordersService.previewOrder(req.user.userId, dto);
  }

  @Post('orders')
  createOrder(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateOrderDto,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    return this.ordersService.createOrder(
      req.user.userId,
      dto,
      idempotencyKey,
    );
  }

  @Get('orders/:orderCode')
  getOrderByCode(
    @Req() req: AuthenticatedRequest,
    @Param('orderCode') orderCode: string,
  ) {
    return this.ordersService.getOrderByCode(req.user.userId, orderCode);
  }
}
