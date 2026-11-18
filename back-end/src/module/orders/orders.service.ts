import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { PrismaService } from 'src/prisma.service';
import { Prisma } from '../../generated/prisma/client.js';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderSource, PreviewOrderDto } from './dto/preview-order.dto';

export const FIXED_SHIPPING_FEE = new Prisma.Decimal('20000.00');
export const ZERO_DISCOUNT = new Prisma.Decimal('0.00');

const DEFAULT_PAYMENT_METHODS = [
  { method_name: 'COD', description: 'Thanh toán khi nhận hàng (COD)' },
  {
    method_name: 'BANK_TRANSFER',
    description: 'Chuyển khoản ngân hàng',
  },
  { method_name: 'MOMO', description: 'Ví điện tử MoMo' },
  { method_name: 'VNPAY', description: 'Cổng thanh toán VNPay' },
];

interface ResolvedOrderLine {
  productId: number;
  productName: string;
  sku: string;
  thumbnail: string | null;
  unitPrice: Prisma.Decimal;
  quantity: number;
  subtotal: Prisma.Decimal;
  stock: number;
}

@Injectable()
export class OrdersService {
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

  private generateOrderCode(): string {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const datePart = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}`;
    const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
    return `ORD-${datePart}-${rand}`;
  }

  private computeRequestHash(dto: CreateOrderDto): string {
    const canonical = {
      source: dto.source,
      productIds: dto.source === OrderSource.CART && dto.productIds
        ? [...dto.productIds].sort((a, b) => a - b)
        : null,
      productId: dto.source === OrderSource.BUY_NOW ? dto.productId : null,
      quantity: dto.source === OrderSource.BUY_NOW ? dto.quantity : null,
      paymentMethodId: dto.paymentMethodId,
      receiverName: dto.receiverName.trim(),
      receiverPhone: dto.receiverPhone.trim(),
      shippingAddress: dto.shippingAddress.trim(),
      note: dto.note.trim(),
    };
    return crypto
      .createHash('sha256')
      .update(JSON.stringify(canonical))
      .digest('hex');
  }

  private formatOrderResponse(order: {
    id: number;
    order_code: string;
    status: string | null;
    total_amount: Prisma.Decimal;
    shipping_fee: Prisma.Decimal | null;
    discount_amount: Prisma.Decimal | null;
    final_amount: Prisma.Decimal;
    receiver_name: string;
    receiver_phone: string;
    shipping_address: string;
    note: string | null;
    created_at: Date | null;
    payment_methods: {
      id: number;
      method_name: string;
      description: string | null;
    };
    order_items: Array<{
      id: number;
      product_id: number;
      product_name: string;
      product_thumbnail: string | null;
      sku: string | null;
      price: Prisma.Decimal;
      quantity: number;
      subtotal: Prisma.Decimal;
    }>;
  }) {
    return {
      id: order.id,
      orderCode: order.order_code,
      status: order.status ?? 'PENDING',
      totalAmount: order.total_amount.toFixed(2),
      shippingFee: (order.shipping_fee ?? FIXED_SHIPPING_FEE).toFixed(2),
      discountAmount: (order.discount_amount ?? ZERO_DISCOUNT).toFixed(2),
      finalAmount: order.final_amount.toFixed(2),
      receiverName: order.receiver_name,
      receiverPhone: order.receiver_phone,
      shippingAddress: order.shipping_address,
      note: order.note ?? '',
      createdAt: order.created_at,
      paymentMethod: {
        id: order.payment_methods.id,
        methodName: order.payment_methods.method_name,
        description: order.payment_methods.description,
      },
      items: order.order_items.map((item) => ({
        id: item.id,
        productId: item.product_id,
        productName: item.product_name,
        productThumbnail: item.product_thumbnail,
        sku: item.sku,
        unitPrice: item.price.toFixed(2),
        quantity: item.quantity,
        subtotal: item.subtotal.toFixed(2),
      })),
    };
  }

  private async resolveOrderLines(
    tx: Prisma.TransactionClient,
    userId: number,
    source: OrderSource,
    productId?: number,
    quantity?: number,
    productIds?: number[],
  ): Promise<{ cartId: number | null; lines: ResolvedOrderLine[] }> {
    let requestedItems: Array<{ productId: number; quantity: number }> = [];
    let cartId: number | null = null;

    if (source === OrderSource.CART) {
      const cart = await tx.cart.findUnique({
        where: { user_id: userId },
        include: {
          cart_items: {
            ...(productIds ? { where: { product_id: { in: productIds } } } : {}),
            orderBy: { product_id: 'asc' },
          },
        },
      });

      if (!cart || cart.cart_items.length === 0) {
        throw new BadRequestException('Giỏ hàng đang trống.');
      }

      if (productIds && cart.cart_items.length !== productIds.length) {
        throw new BadRequestException('Một số sản phẩm đã chọn không còn trong giỏ hàng.');
      }

      cartId = cart.id;
      requestedItems = cart.cart_items.map((item) => ({
        productId: item.product_id,
        quantity: item.quantity,
      }));
    } else {
      if (!productId || !quantity || quantity < 1) {
        throw new BadRequestException(
          'Thông tin sản phẩm mua ngay không hợp lệ.',
        );
      }
      requestedItems = [{ productId, quantity }];
    }

    const requestedProductIds = requestedItems.map((i) => i.productId);
    const products = await tx.products.findMany({
      where: { id: { in: requestedProductIds } },
      select: {
        id: true,
        product_name: true,
        sku: true,
        price: true,
        sale_price: true,
        quantity: true,
        status: true,
        thumbnail: true,
        product_images: {
          select: { image_url: true },
          orderBy: { is_thumbnail: 'desc' },
          take: 1,
        },
      },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));
    const lines: ResolvedOrderLine[] = [];

    for (const reqItem of requestedItems) {
      const product = productMap.get(reqItem.productId);
      if (!product) {
        throw new NotFoundException(
          `Sản phẩm #${reqItem.productId} không tồn tại.`,
        );
      }
      if (product.status !== 'ACTIVE') {
        throw new ConflictException(
          `Sản phẩm "${product.product_name}" hiện đã ngừng bán.`,
        );
      }
      const stock = product.quantity ?? 0;
      if (stock < reqItem.quantity) {
        throw new ConflictException(
          `Sản phẩm "${product.product_name}" chỉ còn ${stock} sản phẩm trong kho.`,
        );
      }

      const unitPrice = this.resolveUnitPrice(product);
      const subtotal = unitPrice.mul(reqItem.quantity);

      lines.push({
        productId: product.id,
        productName: product.product_name,
        sku: product.sku,
        thumbnail:
          product.thumbnail || product.product_images[0]?.image_url || null,
        unitPrice,
        quantity: reqItem.quantity,
        subtotal,
        stock,
      });
    }

    return { cartId, lines };
  }

  private buildSummary(lines: ResolvedOrderLine[]) {
    let totalAmount = new Prisma.Decimal(0);
    for (const line of lines) {
      totalAmount = totalAmount.plus(line.subtotal);
    }
    const finalAmount = totalAmount
      .plus(FIXED_SHIPPING_FEE)
      .minus(ZERO_DISCOUNT);

    return {
      items: lines.map((l) => ({
        productId: l.productId,
        productName: l.productName,
        sku: l.sku,
        thumbnail: l.thumbnail,
        unitPrice: l.unitPrice.toFixed(2),
        quantity: l.quantity,
        subtotal: l.subtotal.toFixed(2),
        stock: l.stock,
      })),
      totalAmount: totalAmount.toFixed(2),
      shippingFee: FIXED_SHIPPING_FEE.toFixed(2),
      discountAmount: ZERO_DISCOUNT.toFixed(2),
      finalAmount: finalAmount.toFixed(2),
    };
  }

  async getPaymentMethods() {
    const existing = await this.prisma.payment_methods.findMany({
      orderBy: { id: 'asc' },
    });

    if (existing.length === 0) {
      for (const method of DEFAULT_PAYMENT_METHODS) {
        await this.prisma.payment_methods.upsert({
          where: { method_name: method.method_name },
          create: method,
          update: {},
        });
      }
      return this.prisma.payment_methods.findMany({
        orderBy: { id: 'asc' },
      });
    }

    return existing;
  }

  async previewOrder(userId: number, dto: PreviewOrderDto) {
    const { lines } = await this.prisma.$transaction((tx) =>
      this.resolveOrderLines(
        tx,
        userId,
        dto.source,
        dto.productId,
        dto.quantity,
        dto.productIds,
      ),
    );
    return this.buildSummary(lines);
  }

  async createOrder(
    userId: number,
    dto: CreateOrderDto,
    idempotencyKeyHeader?: string,
  ) {
    const idempotencyKey = idempotencyKeyHeader?.trim() || null;
    if (idempotencyKey && idempotencyKey.length > 100) {
      throw new BadRequestException('Idempotency-Key tối đa 100 ký tự.');
    }

    const requestHash = this.computeRequestHash(dto);

    if (idempotencyKey) {
      const existingOrder = await this.prisma.orders.findUnique({
        where: {
          user_id_idempotency_key: {
            user_id: userId,
            idempotency_key: idempotencyKey,
          },
        },
        include: {
          payment_methods: true,
          order_items: true,
        },
      });

      if (existingOrder) {
        if (existingOrder.request_hash === requestHash) {
          return this.formatOrderResponse(existingOrder);
        }
        throw new ConflictException(
          'Khóa idempotency đã được sử dụng cho một nội dung đặt hàng khác.',
        );
      }
    }

    try {
      const createdOrder = await this.prisma.$transaction(async (tx) => {
        const paymentMethod = await tx.payment_methods.findUnique({
          where: { id: dto.paymentMethodId },
        });
        if (!paymentMethod) {
          throw new BadRequestException(
            'Phương thức thanh toán không tồn tại hoặc không hợp lệ.',
          );
        }

        const { cartId, lines } = await this.resolveOrderLines(
          tx,
          userId,
          dto.source,
          dto.productId,
          dto.quantity,
          dto.productIds,
        );

        // Kiểm tra giá thay đổi giữa preview và bước tạo đơn cuối
        if (dto.expectedItems && dto.expectedItems.length > 0) {
          const expectedMap = new Map<number, Prisma.Decimal>(
            dto.expectedItems.map((e) => [
              e.productId,
              new Prisma.Decimal(e.unitPrice),
            ]),
          );
          const hasPriceMismatch = lines.some((line) => {
            const expectedPrice = expectedMap.get(line.productId);
            return !expectedPrice || !expectedPrice.equals(line.unitPrice);
          });

          if (hasPriceMismatch) {
            throw new ConflictException({
              code: 'PRICE_CHANGED',
              message:
                'Giá sản phẩm đã thay đổi so với lúc xem trước. Vui lòng xác nhận lại đơn hàng với giá mới.',
              updatedSummary: this.buildSummary(lines),
            });
          }
        }

        // Trừ tồn kho an toàn (điều kiện status ACTIVE & quantity >= ordered)
        for (const line of lines) {
          const updated = await tx.products.updateMany({
            where: {
              id: line.productId,
              status: 'ACTIVE',
              quantity: { gte: line.quantity },
            },
            data: {
              quantity: { decrement: line.quantity },
              sold: { increment: line.quantity },
            },
          });

          if (updated.count === 0) {
            throw new ConflictException(
              `Sản phẩm "${line.productName}" không đủ tồn kho hoặc đã ngừng bán.`,
            );
          }
        }

        let totalAmount = new Prisma.Decimal(0);
        for (const line of lines) {
          totalAmount = totalAmount.plus(line.subtotal);
        }
        const finalAmount = totalAmount
          .plus(FIXED_SHIPPING_FEE)
          .minus(ZERO_DISCOUNT);

        const orderCode = this.generateOrderCode();

        const order = await tx.orders.create({
          data: {
            user_id: userId,
            payment_method_id: dto.paymentMethodId,
            order_code: orderCode,
            total_amount: totalAmount,
            shipping_fee: FIXED_SHIPPING_FEE,
            discount_amount: ZERO_DISCOUNT,
            final_amount: finalAmount,
            receiver_name: dto.receiverName,
            receiver_phone: dto.receiverPhone,
            shipping_address: dto.shippingAddress,
            note: dto.note,
            status: 'PENDING',
            idempotency_key: idempotencyKey,
            request_hash: idempotencyKey ? requestHash : null,
            order_items: {
              create: lines.map((line) => ({
                product_id: line.productId,
                product_name: line.productName,
                product_thumbnail: line.thumbnail,
                sku: line.sku,
                price: line.unitPrice,
                quantity: line.quantity,
                subtotal: line.subtotal,
              })),
            },
          },
          include: {
            payment_methods: true,
            order_items: true,
          },
        });

        // Nếu đặt từ giỏ: chỉ xóa đúng sản phẩm/số lượng đã đặt, bảo vệ thay đổi đồng thời ngoài đơn
        if (dto.source === OrderSource.CART && cartId !== null) {
          for (const line of lines) {
            const deleted = await tx.cart_items.deleteMany({
              where: {
                cart_id: cartId,
                product_id: line.productId,
                quantity: { lte: line.quantity },
              },
            });

            if (deleted.count === 0) {
              await tx.cart_items.updateMany({
                where: {
                  cart_id: cartId,
                  product_id: line.productId,
                  quantity: { gt: line.quantity },
                },
                data: {
                  quantity: { decrement: line.quantity },
                },
              });
            }
          }
        }

        return order;
      });

      return this.formatOrderResponse(createdOrder);
    } catch (error) {
      if (
        idempotencyKey &&
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        const existingOrder = await this.prisma.orders.findUnique({
          where: {
            user_id_idempotency_key: {
              user_id: userId,
              idempotency_key: idempotencyKey,
            },
          },
          include: {
            payment_methods: true,
            order_items: true,
          },
        });

        if (existingOrder) {
          if (existingOrder.request_hash === requestHash) {
            return this.formatOrderResponse(existingOrder);
          }
          throw new ConflictException(
            'Khóa idempotency đã được sử dụng cho một nội dung đặt hàng khác.',
          );
        }
      }
      throw error;
    }
  }

  async getOrderByCode(userId: number, orderCode: string) {
    const order = await this.prisma.orders.findUnique({
      where: { order_code: orderCode },
      include: {
        payment_methods: true,
        order_items: {
          orderBy: { id: 'asc' },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Không tìm thấy đơn hàng.');
    }

    if (order.user_id !== userId) {
      throw new ForbiddenException('Bạn không có quyền xem đơn hàng này.');
    }

    return this.formatOrderResponse(order);
  }
}
