import { Type } from 'class-transformer';
import { ArrayNotEmpty, ArrayUnique, IsArray, IsEnum, IsInt, IsOptional, Min, ValidateIf } from 'class-validator';

export enum OrderSource {
  CART = 'CART',
  BUY_NOW = 'BUY_NOW',
}

export class PreviewOrderDto {
  @IsEnum(OrderSource, { message: 'Nguồn đặt hàng phải là CART hoặc BUY_NOW.' })
  source!: OrderSource;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  productIds?: number[];

  @ValidateIf((o: PreviewOrderDto) => o.source === OrderSource.BUY_NOW)
  @Type(() => Number)
  @IsInt({ message: 'Mã sản phẩm phải là số nguyên.' })
  @Min(1, { message: 'Mã sản phẩm không hợp lệ.' })
  productId?: number;

  @ValidateIf((o: PreviewOrderDto) => o.source === OrderSource.BUY_NOW)
  @Type(() => Number)
  @IsInt({ message: 'Số lượng phải là số nguyên dương.' })
  @Min(1, { message: 'Số lượng tối thiểu là 1.' })
  quantity?: number;
}
