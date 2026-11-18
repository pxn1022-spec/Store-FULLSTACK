import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import { Prisma } from '../../generated/prisma/client.js';

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  private resolveUnitPrice(product: {
    price: number;
    sale_price: Prisma.Decimal | null;
  }): Prisma.Decimal {
    if (product.sale_price !== null && product.sale_price !== undefined) {
      return new Prisma.Decimal(product.sale_price.toString());
    }
    return new Prisma.Decimal(product.price);
  }

  async getCart(userId: number) {
    const cart = await this.prisma.cart.findUnique({
      where: { user_id: userId },
      include: {
        cart_items: {
          orderBy: { created_at: 'asc' },
          include: {
            products: {
              select: {
                id: true,
                product_name: true,
                sku: true,
                price: true,
                sale_price: true,
                discount_percent: true,
                quantity: true,
                status: true,
                thumbnail: true,
                product_images: {
                  select: { image_url: true },
                  orderBy: { is_thumbnail: 'desc' },
                  take: 1,
                },
              },
            },
          },
        },
      },
    });

    if (!cart || cart.cart_items.length === 0) {
      return {
        items: [],
        totalItems: 0,
        totalAmount: '0.00',
      };
    }

    let totalItems = 0;
    let totalAmount = new Prisma.Decimal(0);

    const items = cart.cart_items.map((item) => {
      const unitPrice = this.resolveUnitPrice(item.products);
      const lineTotal = unitPrice.mul(item.quantity);
      totalItems += item.quantity;
      totalAmount = totalAmount.plus(lineTotal);

      return {
        id: item.id,
        productId: item.product_id,
        productName: item.products.product_name,
        sku: item.products.sku,
        thumbnail:
          item.products.thumbnail ||
          item.products.product_images[0]?.image_url ||
          null,
        originalPrice: item.products.price,
        discountPercent: item.products.discount_percent,
        unitPrice: unitPrice.toFixed(2),
        quantity: item.quantity,
        stock: item.products.quantity ?? 0,
        status: item.products.status ?? 'ACTIVE',
        lineTotal: lineTotal.toFixed(2),
      };
    });

    return {
      items,
      totalItems,
      totalAmount: totalAmount.toFixed(2),
    };
  }

  async addItem(userId: number, productId: number, quantity: number) {
    const product = await this.prisma.products.findUnique({
      where: { id: productId },
      select: { id: true, quantity: true, status: true, product_name: true },
    });

    if (!product) {
      throw new NotFoundException('Sản phẩm không tồn tại.');
    }

    if (product.status !== 'ACTIVE') {
      throw new ConflictException('Sản phẩm hiện đã ngừng bán.');
    }

    const stock = product.quantity ?? 0;
    if (stock <= 0) {
      throw new ConflictException('Sản phẩm đã hết hàng.');
    }

    const cart = await this.prisma.cart.upsert({
      where: { user_id: userId },
      create: { user_id: userId },
      update: {},
    });

    const existing = await this.prisma.cart_items.findUnique({
      where: {
        cart_id_product_id: {
          cart_id: cart.id,
          product_id: productId,
        },
      },
    });

    const nextQuantity = (existing?.quantity ?? 0) + quantity;
    if (nextQuantity > stock) {
      throw new BadRequestException(
        `Số lượng trong giỏ vượt quá tồn kho hiện có (${stock}).`,
      );
    }

    await this.prisma.cart_items.upsert({
      where: {
        cart_id_product_id: {
          cart_id: cart.id,
          product_id: productId,
        },
      },
      create: {
        cart_id: cart.id,
        product_id: productId,
        quantity,
      },
      update: {
        quantity: nextQuantity,
      },
    });

    return this.getCart(userId);
  }

  async updateItemQuantity(
    userId: number,
    productId: number,
    quantity: number,
  ) {
    const cart = await this.prisma.cart.findUnique({
      where: { user_id: userId },
    });

    if (!cart) {
      throw new NotFoundException('Giỏ hàng không tồn tại.');
    }

    const existing = await this.prisma.cart_items.findUnique({
      where: {
        cart_id_product_id: {
          cart_id: cart.id,
          product_id: productId,
        },
      },
    });

    if (!existing) {
      throw new NotFoundException('Sản phẩm không có trong giỏ hàng.');
    }

    const product = await this.prisma.products.findUnique({
      where: { id: productId },
      select: { quantity: true, status: true },
    });

    if (!product || product.status !== 'ACTIVE') {
      throw new ConflictException('Sản phẩm hiện đã ngừng bán.');
    }

    const stock = product.quantity ?? 0;
    if (quantity > stock) {
      throw new BadRequestException(
        `Số lượng yêu cầu vượt quá tồn kho hiện có (${stock}).`,
      );
    }

    await this.prisma.cart_items.update({
      where: { id: existing.id },
      data: { quantity },
    });

    return this.getCart(userId);
  }

  async removeItem(userId: number, productId: number) {
    const cart = await this.prisma.cart.findUnique({
      where: { user_id: userId },
    });

    if (!cart) {
      return this.getCart(userId);
    }

    await this.prisma.cart_items.deleteMany({
      where: {
        cart_id: cart.id,
        product_id: productId,
      },
    });

    return this.getCart(userId);
  }
}
