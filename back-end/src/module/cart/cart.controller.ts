import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { Request } from 'express';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { MergeCartDto } from './dto/merge-cart.dto';
import { RemoveCartItemsDto } from './dto/remove-cart-items.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import { CartService } from './cart.service';

// Nhóm định tuyến cho toàn bộ API giỏ hàng với prefix /cart (đã được bảo vệ bởi JwtAuthGuard global)
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  // GET /cart - Lấy toàn bộ giỏ hàng của user đang đăng nhập
  @Get()
  getCart(@Req() req: Request & { user: { userId: number } }) {
    return this.cartService.getCart(req.user.userId);
  }

  // POST /cart/items - Thêm sản phẩm vào giỏ (hoặc cộng dồn số lượng nếu đã có)
  @Post('items')
  addItem(
    @Req() req: Request & { user: { userId: number } },
    @Body() dto: AddCartItemDto,
  ) {
    return this.cartService.addItem(req.user.userId, dto);
  }

  // PATCH /cart/items/:productId - Cập nhật số lượng của 1 sản phẩm trong giỏ
  @Patch('items/:productId')
  updateItem(
    @Req() req: Request & { user: { userId: number } },
    @Param('productId', ParseIntPipe) productId: number,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItem(
      req.user.userId,
      productId,
      dto.quantity,
    );
  }

  // POST /cart/items/bulk-delete - Xóa nhiều sản phẩm đã chọn khỏi giỏ hàng cùng lúc
  @Post('items/bulk-delete')
  removeItems(
    @Req() req: Request & { user: { userId: number } },
    @Body() dto: RemoveCartItemsDto,
  ) {
    return this.cartService.removeItems(req.user.userId, dto.productIds);
  }

  // DELETE /cart/items/:productId - Xóa 1 sản phẩm khỏi giỏ hàng
  @Delete('items/:productId')
  removeItem(
    @Req() req: Request & { user: { userId: number } },
    @Param('productId', ParseIntPipe) productId: number,
  ) {
    return this.cartService.removeItem(req.user.userId, productId);
  }

  // DELETE /cart - Xóa sạch toàn bộ sản phẩm trong giỏ hàng
  @Delete()
  clearCart(@Req() req: Request & { user: { userId: number } }) {
    return this.cartService.clearCart(req.user.userId);
  }

  // POST /cart/merge - Gộp giỏ hàng tạm (guest) vào giỏ của user sau khi đăng nhập
  @Post('merge')
  mergeCart(
    @Req() req: Request & { user: { userId: number } },
    @Body() dto: MergeCartDto,
  ) {
    return this.cartService.mergeCart(req.user.userId, dto.items);
  }
}
