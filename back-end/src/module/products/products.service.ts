import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private readonly prismaService: PrismaService) {}
  // Lấy loại sản phẩm cho page
  async findByCategory(id: number, page: number, limit: number, sort?: string) {
    const skip = (page - 1) * limit;

    let orderBy = {};

    if (sort === 'price_asc') {
      orderBy = {
        sale_price: 'asc',
      };
    }

    if (sort === 'price_desc') {
      orderBy = {
        sale_price: 'desc',
      };
    }

    if (sort === 'oldest') {
      orderBy = {
        created_at: 'asc',
      };
    }

    if (sort === 'newest') {
      orderBy = {
        created_at: 'desc',
      };
    }

    const [products, total] = await Promise.all([
      this.prismaService.products.findMany({
        where: {
          category_id: id,
        },

        select: {
          id: true,
          product_name: true,
          price: true,
          discount_percent: true,
          sale_price: true,

          product_images: {
            select: {
              image_url: true,
            },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),

      this.prismaService.products.count({
        where: {
          category_id: id,
        },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      products,

      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  // lấy category + name linh kiện
  async findBySeries(
    id: number,
    name: string,
    page: number,
    limit: number,
    sort?: string,
  ) {
    const skip = (page - 1) * limit;

    let orderBy = {};

    if (sort === 'price_asc') {
      orderBy = {
        sale_price: 'asc',
      };
    }

    if (sort === 'price_desc') {
      orderBy = {
        sale_price: 'desc',
      };
    }

    if (sort === 'oldest') {
      orderBy = {
        created_at: 'asc',
      };
    }

    if (sort === 'newest') {
      orderBy = {
        created_at: 'desc',
      };
    }

    const where = {
      categories: {
        id,
      },
      product_series: {
        some: {
          name,
        },
      },
    };

    const [products, total] = await Promise.all([
      this.prismaService.products.findMany({
        where,

        select: {
          id: true,
          product_name: true,
          price: true,
          sale_price: true,
          discount_percent: true,

          product_images: {
            select: {
              image_url: true,
            },
          },
        },

        orderBy,
        skip,
        take: limit,
      }),

      this.prismaService.products.count({
        where,
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      products,

      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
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
        sale_price: true,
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
  // lấy tất cả
  // async findAll(page: number, limit: number, sort?: string) {
  //   const skip = (page - 1) * limit;

  //   let orderBy = {};

  //   if (sort === 'price_asc') {
  //     orderBy = {
  //       price: 'asc',
  //     };
  //   }

  //   if (sort === 'price_desc') {
  //     orderBy = {
  //       price: 'desc',
  //     };
  //   }

  //   if (sort === 'oldest') {
  //     orderBy = {
  //       created_at: 'asc',
  //     };
  //   }

  //   if (sort === 'newest') {
  //     orderBy = {
  //       created_at: 'desc',
  //     };
  //   }

  //   const [products, total] = await Promise.all([
  //     this.prismaService.products.findMany({
  //       select: {
  //         id: true,
  //         product_name: true,
  //         price: true,
  //         discount_percent: true,

  //         product_images: {
  //           select: {
  //             image_url: true,
  //           },
  //         },
  //       },
  //       orderBy,
  //       skip,
  //       take: limit,
  //     }),

  //     this.prismaService.products.count(),
  //   ]);

  //   const totalPages = Math.ceil(total / limit);

  //   return {
  //     products,

  //     pagination: {
  //       page,
  //       limit,
  //       total,
  //       totalPages,
  //     },
  //   };
  // }
}
