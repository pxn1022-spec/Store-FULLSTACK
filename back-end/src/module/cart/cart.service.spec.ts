import { BadRequestException, NotFoundException } from '@nestjs/common';
import { CartService } from './cart.service';

describe('CartService', () => {
  let service: CartService;
  let prisma: any;

  const product = (overrides = {}) => ({
    id: 7,
    product_name: 'Keyboard',
    price: 1000,
    discount_percent: 10,
    sale_price: null,
    quantity: 5,
    status: 'ACTIVE',
    thumbnail: '/keyboard.png',
    product_images: [],
    ...overrides,
  });

  beforeEach(() => {
    prisma = {
      cart: { upsert: jest.fn().mockResolvedValue({ id: 3 }) },
      cart_items: {
        findMany: jest.fn().mockResolvedValue([]),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        upsert: jest.fn(),
        update: jest.fn(),
        deleteMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      products: { findUnique: jest.fn() },
      $transaction: jest.fn((callback) => callback(prisma)),
    };
    service = new CartService(prisma);
  });

  it('creates a cart on read and returns computed totals with numeric decimal prices', async () => {
    prisma.cart_items.findMany.mockResolvedValue([
      {
        quantity: 2,
        products: product({
          sale_price: { toString: () => '700' },
          quantity: 4,
        }),
      },
    ]);
    const result = await service.getCart(11);
    expect(prisma.cart.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { user_id: 11 },
        create: { user_id: 11 },
      }),
    );
    expect(result).toMatchObject({
      totalQuantity: 2,
      originalTotal: 2000,
      discountAmount: 600,
      subtotal: 1400,
    });
    expect(result.items[0]).toMatchObject({
      productId: 7,
      stock: 4,
      sale_price: 700,
      thumbnail: '/keyboard.png',
    });
  });

  it('adds item quantities and enforces stock', async () => {
    prisma.products.findUnique.mockResolvedValue(product());
    prisma.cart_items.findUnique.mockResolvedValue({ quantity: 2 });
    prisma.cart_items.findMany.mockResolvedValue([]);
    await service.addItem(1, { productId: 7, quantity: 2 });
    expect(prisma.cart_items.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ update: { quantity: 4 } }),
    );

    prisma.cart_items.findUnique.mockResolvedValue({ quantity: 4 });
    await expect(
      service.addItem(1, { productId: 7, quantity: 2 }),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('rejects unavailable products and update attempts for another or missing cart item', async () => {
    prisma.products.findUnique.mockResolvedValue(
      product({ status: 'DISCONTINUED' }),
    );
    await expect(
      service.addItem(1, { productId: 7, quantity: 1 }),
    ).rejects.toBeInstanceOf(BadRequestException);

    prisma.cart_items.findFirst.mockResolvedValue(null);
    await expect(service.updateItem(1, 7, 1)).rejects.toBeInstanceOf(
      NotFoundException,
    );
  });

  it('removes only an item owned by this user cart', async () => {
    prisma.cart_items.deleteMany.mockResolvedValue({ count: 0 });
    await expect(service.removeItem(1, 7)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(prisma.cart_items.deleteMany).toHaveBeenCalledWith({
      where: { cart_id: 3, product_id: 7 },
    });
  });

  it('merges valid items transactionally, caps at stock, and skips unavailable items', async () => {
    prisma.products.findUnique
      .mockResolvedValueOnce(product({ quantity: 3 }))
      .mockResolvedValueOnce(null);
    prisma.cart_items.findUnique.mockResolvedValue({ quantity: 2 });
    prisma.cart_items.findMany.mockResolvedValue([]);
    const result = await service.mergeCart(1, [
      { productId: 7, quantity: 4 },
      { productId: 99, quantity: 1 },
    ]);
    expect(prisma.$transaction).toHaveBeenCalled();
    expect(prisma.cart_items.upsert).toHaveBeenCalledWith(
      expect.objectContaining({ update: { quantity: 3 } }),
    );
    expect(result.warnings).toHaveLength(2);
  });

  it('removes multiple selected items in a single query and avoids duplicate out-of-stock warnings', async () => {
    prisma.cart_items.findMany.mockResolvedValue([
      {
        quantity: 2,
        products: product({ status: 'OUT_OF_STOCK', quantity: 0 }),
      },
    ]);
    const result = await service.removeItems(1, [7, 7, 8]);
    expect(prisma.cart_items.deleteMany).toHaveBeenCalledWith({
      where: { cart_id: 3, product_id: { in: [7, 8] } },
    });
    expect(result.items[0].warnings).toEqual(['Sản phẩm hiện đã hết hàng.']);
  });
});
