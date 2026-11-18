import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsArray, IsInt, Min } from 'class-validator';

// DTO cho API xóa nhiều sản phẩm khỏi giỏ hàng cùng lúc
export class RemoveCartItemsDto {
  @IsArray()
  @ArrayNotEmpty()
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  productIds!: number[];
}
