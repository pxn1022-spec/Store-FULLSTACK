import { Type } from 'class-transformer';
import { IsInt, Min } from 'class-validator';

export class AddCartItemDto {
  @Type(() => Number)
  @IsInt({ message: 'Mã sản phẩm phải là số nguyên.' })
  @Min(1, { message: 'Mã sản phẩm không hợp lệ.' })
  productId!: number;

  @Type(() => Number)
  @IsInt({ message: 'Số lượng phải là số nguyên.' })
  @Min(1, { message: 'Số lượng tối thiểu là 1.' })
  quantity!: number;
}

export class UpdateCartItemDto {
  @Type(() => Number)
  @IsInt({ message: 'Số lượng phải là số nguyên.' })
  @Min(1, { message: 'Số lượng tối thiểu là 1.' })
  quantity!: number;
}
