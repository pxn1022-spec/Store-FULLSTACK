import { Controller, Get, Param } from '@nestjs/common';
import { LaptopsService } from './laptops.service';

@Controller('categories')
export class LaptopsController {
  constructor(private readonly laptopsService: LaptopsService) {}

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.laptopsService.findOne(+id);
  }
}
