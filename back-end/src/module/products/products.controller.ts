import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ProductsService } from './products.service';
import { Public } from 'src/decorator/metadata';

@Controller()
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Public()
  @Get('categories/:id')
  findByCategory(
    @Param('id') id: string,
    @Query('page') page = '1',
    @Query('limit') limit = '12',
    @Query('sort') sort = '',
  ) {
    return this.productsService.findByCategory(+id, +page, +limit, sort);
  }

  @Public()
  @Get('categories/:id/:name')
  findBySeries(
    @Param() params: { id: string; name: string },
    @Query('page') page = '1',
    @Query('limit') limit = '12',
    @Query('sort') sort?: string,
  ) {
    const { id, name } = params;
    return this.productsService.findBySeries(+id, name, +page, +limit, sort);
  }
  @Public()
  @Get('product-detail/:id')
  findOneProduct(@Param('id') id: string) {
    return this.productsService.findOneProduct(+id);
  }

  // @Public()
  // @Get('product-all')
  // findAll(
  //   @Query('page') page = '1',
  //   @Query('limit') limit = '12',
  //   @Query('sort') sort?: string,
  // ) {
  //   return this.productsService.findAll(+page, +limit, sort);
  // }
}
