import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private readonly prismaService: PrismaService) {}

  findOne(id: number) {
    return this.prismaService.products.findMany({
      where: {
        category_id: Number(id),
      },
      // select: {
      //   id: true,
      //   category_name: true,
      //   products: {
      //     take: 12,
      //     select: {
      //       id: true,
      //       product_name: true,
      //       price: true,
      //       discount_percent: true,
      //       // Lấy danh sách hình ảnh
      //       product_images: {
      //         select: {
      //           image_url: true,
      //         },
      //       },
      //     },
      //   },
      // },
      // select: {
      //   id: true,
      //   produc,
      // },
      select: {
        id: true,
        product_name: true,
        price: true,
        discount_percent: true,
        product_images: {
          select: {
            image_url: true,
          },
        },
      },
    });
  }
  // lấy serries cpu
  findBySeries(id: number, name: string) {
    return this.prismaService.products.findMany({
      where: { categories: { id }, product_series: { some: { name } } },
      select: {
        id: true,
        product_name: true,
        price: true,
        discount_percent: true,
        product_images: {
          select: {
            image_url: true,
          },
        },
      },
    });
  }
  //  lấy chi tiết 1 sản phẩm
  async findOneProduct(id: number) {
    const product = await this.prismaService.products.findUnique({
      where: { id },
      select: {
        id: true,
        product_name: true,
        sku: true,
        price: true,
        discount_percent: true,
        quantity: true,
        sold: true,
        short_description: true,
        description: true, // nếu có
        brands: {
          select: {
            id: true,
            brand_name: true,
          },
        },
        categories: {
          select: {
            id: true,
            category_name: true,
          },
        },
        product_images: {
          select: {
            id: true,
            image_url: true,
          },
        },
        product_specifications: {
          select: {
            id: true,
            spec_name: true,
            spec_value: true,
          },
        },
      },
    });

    if (!product) {
      throw new NotFoundException(`Không tìm thấy sản phẩm với ID: ${id}`);
    }

    return product;
  }
}
