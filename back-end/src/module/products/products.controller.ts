import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ProductsService } from './products.service';
import { Public } from 'src/decorator/metadata';

@Controller()
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}
  @Public()
  @Get('categories/:id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(+id);
  }
  @Public()
  @Get('categories/:id/:name')
  findBySeries(@Param() params: { id: string; name: string }) {
    const { id, name } = params;
    return this.productsService.findBySeries(+id, name);
  }
  @Public()
  @Get('product-detail/:id')
  findOneProduct(@Param('id') id: string) {
    return this.productsService.findOneProduct(+id);
  }
}
