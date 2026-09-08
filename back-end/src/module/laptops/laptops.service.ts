import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class LaptopsService {
  constructor(private readonly prismaService: PrismaService) {}

  findOne(id: number) {
    return this.prismaService.categories.findUnique({
      where: { id },
      select: {
        id: true,
        category_name: true,

        products: {
          select: {
            id: true,
            product_name: true,
            price: true,
            discount_percent: true,

            // Relation lấy ảnh
            product_images: {
              select: {
                id: true,
                image_url: true,
              },
            },
          },
        },
      },
    });
  }
}
