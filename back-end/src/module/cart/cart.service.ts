import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import { AddCartItemDto } from './dto/add-cart-item.dto';
import { GuestCartItemDto } from './dto/merge-cart.dto';

// Chỉ lấy các trường sản phẩm cần để hiển thị giỏ, tránh trả toàn bộ dữ liệu sản phẩm.
const productDetails = {
  id: true,
  product_name: true,
  price: true,
  discount_percent: true,
  sale_price: true,
  quantity: true,
  status: true,
  thumbnail: true,
  product_images: {
    select: { image_url: true, is_thumbnail: true },
  },
} as const;

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  // Lấy giỏ của user hoặc tạo nếu chưa có; truyền tx vào db để dùng chung transaction khi gộp giỏ.
  private async ensureCart(userId: number, db: any = this.prisma) {
    return db.cart.upsert({
      where: { user_id: userId },
      create: { user_id: userId },
      update: {},
      select: { id: true },
    });
  }

  // Đọc giá và tồn kho hiện tại từ sản phẩm, không dùng giá do frontend gửi lên.
  async getCart(userId: number) {
    const cart = await this.ensureCart(userId);
    const rows = await this.prisma.cart_items.findMany({
      where: { cart_id: cart.id },
      include: { products: { select: productDetails } },
      orderBy: { id: 'asc' },
    });

    const items = rows.map((row) => {
      const product = row.products;
      // Đổi giá Decimal từ database sang number để tính tiền và trả về frontend.
      const price = Number(product.price);
      const salePrice =
        product.sale_price == null ? null : Number(String(product.sale_price));
      // Ưu tiên sale_price nếu có; nếu không mới tính giá theo phần trăm giảm.
      const unitPrice =
        salePrice ?? Math.round(price * (1 - product.discount_percent / 100));
      const stock = product.quantity ?? 0;
      // Ưu tiên ảnh đánh dấu thumbnail, rồi ảnh đầu tiên, cuối cùng là thumbnail của sản phẩm.
      const image =
        product.product_images.find((entry) => entry.is_thumbnail)?.image_url ??
        product.product_images[0]?.image_url ??
        product.thumbnail;
      // Khi xem giỏ chỉ cảnh báo, không tự xóa sản phẩm hoặc giảm số lượng user đã chọn.
      const warnings: string[] = [];
      if (product.status === 'OUT_OF_STOCK' || stock <= 0)
        warnings.push('Sản phẩm hiện đã hết hàng.');
      if (product.status === 'DISCONTINUED')
        warnings.push('Sản phẩm đã ngừng kinh doanh.');
      if (product.status === 'ACTIVE' && stock > 0 && row.quantity > stock)
        warnings.push(`Số lượng trong giỏ vượt tồn kho hiện tại (${stock}).`);
      const originalTotal = price * row.quantity;
      const lineSubtotal = unitPrice * row.quantity;
      return {
        productId: product.id,
        productName: product.product_name,
        thumbnail: image,
        quantity: row.quantity,
        stock,
        status: product.status,
        price,
        discount_percent: product.discount_percent,
        sale_price: salePrice,
        unitPrice,
        originalTotal,
        discountAmount: Math.max(0, originalTotal - lineSubtotal),
        subtotal: lineSubtotal,
        warnings,
      };
    });

    // Tổng tiền hàng chưa gồm phí vận chuyển; gom cảnh báo kèm productId để frontend hiển thị.
    return {
      items,
      totalQuantity: items.reduce((sum, item) => sum + item.quantity, 0),
      originalTotal: items.reduce((sum, item) => sum + item.originalTotal, 0),
      discountAmount: items.reduce((sum, item) => sum + item.discountAmount, 0),
      subtotal: items.reduce((sum, item) => sum + item.subtotal, 0),
      warnings: items.flatMap((item) =>
        item.warnings.map((message) => ({
          productId: item.productId,
          message,
        })),
      ),
    };
  }

  // Thêm vào giỏ là cộng thêm số lượng, không ghi đè số lượng đang có.
  async addItem(userId: number, dto: AddCartItemDto) {
    const product = await this.prisma.products.findUnique({
      where: { id: dto.productId },
    });
    this.assertPurchasable(product, dto.productId);
    if (!product)
      throw new NotFoundException(
        `Không tìm thấy sản phẩm với ID: ${dto.productId}`,
      );
    const cart = await this.ensureCart(userId);
    const existing = await this.prisma.cart_items.findUnique({
      where: {
        cart_id_product_id: { cart_id: cart.id, product_id: dto.productId },
      },
    });
    // So tổng số lượng sau khi cộng với tồn kho, không chỉ kiểm tra lượng vừa thêm.
    const nextQuantity = (existing?.quantity ?? 0) + dto.quantity;
    if (nextQuantity > (product.quantity ?? 0)) {
      throw new BadRequestException(
        `Chỉ còn ${product.quantity ?? 0} sản phẩm trong kho.`,
      );
    }
    // Khóa ghép cart_id_product_id xác định một sản phẩm trong một giỏ: chưa có thì tạo, có rồi thì cập nhật.
    await this.prisma.cart_items.upsert({
      where: {
        cart_id_product_id: { cart_id: cart.id, product_id: dto.productId },
      },
      create: {
        cart_id: cart.id,
        product_id: dto.productId,
        quantity: dto.quantity,
      },
      update: { quantity: nextQuantity },
    });
    return this.getCart(userId);
  }

  // Khác addItem: quantity là số lượng mới thay thế hoàn toàn số lượng cũ.
  async updateItem(userId: number, productId: number, quantity: number) {
    const cart = await this.ensureCart(userId);
    // Chỉ tìm trong giỏ của user hiện tại, không cho sửa sản phẩm trong giỏ người khác.
    const item = await this.prisma.cart_items.findFirst({
      where: { cart_id: cart.id, product_id: productId },
    });
    if (!item)
      throw new NotFoundException('Không tìm thấy sản phẩm trong giỏ hàng.');
    const product = await this.prisma.products.findUnique({
      where: { id: productId },
    });
    this.assertPurchasable(product, productId);
    if (!product)
      throw new NotFoundException(
        `Không tìm thấy sản phẩm với ID: ${productId}`,
      );
    if (quantity > (product.quantity ?? 0)) {
      throw new BadRequestException(
        `Chỉ còn ${product.quantity ?? 0} sản phẩm trong kho.`,
      );
    }
    await this.prisma.cart_items.update({
      where: { id: item.id },
      data: { quantity },
    });
    return this.getCart(userId);
  }

  // Giới hạn theo cart.id để chỉ xóa dòng hàng thuộc giỏ của user hiện tại.
  async removeItem(userId: number, productId: number) {
    const cart = await this.ensureCart(userId);
    const result = await this.prisma.cart_items.deleteMany({
      where: { cart_id: cart.id, product_id: productId },
    });
    if (!result.count)
      throw new NotFoundException('Không tìm thấy sản phẩm trong giỏ hàng.');
    return this.getCart(userId);
  }

  // Xóa nhiều sản phẩm đã chọn trong 1 lần truy vấn theo cart.id của user hiện tại.
  async removeItems(userId: number, productIds: number[]) {
    const uniqueIds = Array.from(new Set(productIds));
    const cart = await this.ensureCart(userId);
    await this.prisma.cart_items.deleteMany({
      where: { cart_id: cart.id, product_id: { in: uniqueIds } },
    });
    return this.getCart(userId);
  }

  // Chỉ xóa các dòng hàng, giữ lại bản ghi giỏ để dùng cho lần thêm tiếp theo.
  async clearCart(userId: number) {
    const cart = await this.ensureCart(userId);
    await this.prisma.cart_items.deleteMany({ where: { cart_id: cart.id } });
    return this.getCart(userId);
  }

  // Gộp giỏ khách vào giỏ tài khoản sau đăng nhập: cộng số lượng, bỏ qua hàng không còn bán được.
  async mergeCart(userId: number, guestItems: GuestCartItemDto[]) {
    const warnings: Array<{ productId: number; message: string }> = [];
    // Các thay đổi database cùng thành công hoặc cùng rollback nếu phát sinh lỗi trong transaction.
    await this.prisma.$transaction(async (tx) => {
      const cart = await this.ensureCart(userId, tx);
      for (const guestItem of guestItems) {
        const product = await tx.products.findUnique({
          where: { id: guestItem.productId },
        });
        // Không ném lỗi cho hàng không hợp lệ để các sản phẩm còn lại vẫn được gộp.
        if (
          !product ||
          product.status !== 'ACTIVE' ||
          (product.quantity ?? 0) <= 0
        ) {
          warnings.push({
            productId: guestItem.productId,
            message:
              'Sản phẩm không tồn tại, đã ngừng bán hoặc hết hàng nên được bỏ qua.',
          });
          continue;
        }
        const existing = await tx.cart_items.findUnique({
          where: {
            cart_id_product_id: {
              cart_id: cart.id,
              product_id: guestItem.productId,
            },
          },
        });
        const requested = (existing?.quantity ?? 0) + guestItem.quantity;
        // Khác thêm/sửa: khi gộp thì giới hạn bằng tồn kho và cảnh báo, thay vì từ chối cả yêu cầu.
        const finalQuantity = Math.min(requested, product.quantity!);
        if (requested > finalQuantity) {
          warnings.push({
            productId: guestItem.productId,
            message: `Số lượng đã được giới hạn còn ${finalQuantity} sản phẩm theo tồn kho.`,
          });
        }
        await tx.cart_items.upsert({
          where: {
            cart_id_product_id: {
              cart_id: cart.id,
              product_id: guestItem.productId,
            },
          },
          create: {
            cart_id: cart.id,
            product_id: guestItem.productId,
            quantity: finalQuantity,
          },
          update: { quantity: finalQuantity },
        });
      }
    });
    // warnings ở cuối thay thế cảnh báo của getCart bằng danh sách cảnh báo riêng của lần gộp này.
    return { ...(await this.getCart(userId)), warnings };
  }

  // Kiểm tra chung cho thêm/sửa; ném 404 nếu không có sản phẩm, 400 nếu ngừng bán hoặc hết hàng.
  private assertPurchasable(
    product: any,
    productId: number,
  ): asserts product is NonNullable<typeof product> {
    if (!product)
      throw new NotFoundException(
        `Không tìm thấy sản phẩm với ID: ${productId}`,
      );
    if (product.status !== 'ACTIVE')
      throw new BadRequestException('Sản phẩm hiện không được kinh doanh.');
    if ((product.quantity ?? 0) <= 0)
      throw new BadRequestException('Sản phẩm hiện đã hết hàng.');
  }
}
