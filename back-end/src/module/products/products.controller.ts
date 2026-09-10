import { Controller, Get, Param } from '@nestjs/common';
import { ProductsService } from './products.service';

@Controller()
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get('categories/:id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(+id);
  }
  @Get('product-detail/:id')
  findOneProduct(@Param('id') id: string) {
    return this.productsService.findOneProduct(+id);
  }
}
