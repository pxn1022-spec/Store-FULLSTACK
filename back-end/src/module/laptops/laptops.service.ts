import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class LaptopsService {
  constructor(private readonly prismaService: PrismaService) {}

  findOne(id: number) {
    return this.prismaService.categories.findUnique({
      where: {
        id,
      },
      select: {
        id: true,
        category_name: true,
        products: {
          take: 12,
          select: {
            id: true,
            product_name: true,
            price: true,
            discount_percent: true,
            // Lấy thông tin thương hiệu qua relation
            brands: {
              select: {
                brand_name: true,
              },
            },
            // Lấy danh sách hình ảnh
            product_images: {
              select: {
                image_url: true,
              },
            },
          },
        },
      },
    });
  }
}
