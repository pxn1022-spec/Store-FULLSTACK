import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  ArrayNotEmpty,
  ArrayUnique,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { OrderSource } from './preview-order.dto';

const trimString = ({ value }: { value: unknown }) =>
  typeof value === 'string' ? value.trim() : value;

export class ExpectedOrderItemDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  productId!: number;

  @Transform(({ value }) => (value !== undefined && value !== null ? String(value).trim() : value))
  @IsString()
  @IsNotEmpty()
  unitPrice!: string;
}

export class CreateOrderDto {
  @IsEnum(OrderSource, { message: 'Nguồn đặt hàng phải là CART hoặc BUY_NOW.' })
  source!: OrderSource;

  @IsOptional()
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  productIds?: number[];

  @ValidateIf((o: CreateOrderDto) => o.source === OrderSource.BUY_NOW)
  @Type(() => Number)
  @IsInt({ message: 'Mã sản phẩm phải là số nguyên.' })
  @Min(1, { message: 'Mã sản phẩm không hợp lệ.' })
  productId?: number;

  @ValidateIf((o: CreateOrderDto) => o.source === OrderSource.BUY_NOW)
  @Type(() => Number)
  @IsInt({ message: 'Số lượng phải là số nguyên dương.' })
  @Min(1, { message: 'Số lượng tối thiểu là 1.' })
  quantity?: number;

  @Type(() => Number)
  @IsInt({ message: 'Phương thức thanh toán không hợp lệ.' })
  @Min(1, { message: 'Phương thức thanh toán không hợp lệ.' })
  paymentMethodId!: number;

  @Transform(trimString)
  @IsString({ message: 'Họ tên người nhận không hợp lệ.' })
  @IsNotEmpty({ message: 'Họ và tên người nhận là bắt buộc.' })
  @MaxLength(100, { message: 'Họ tên tối đa 100 ký tự.' })
  receiverName!: string;

  @Transform(trimString)
  @IsString({ message: 'Số điện thoại không hợp lệ.' })
  @IsNotEmpty({ message: 'Số điện thoại là bắt buộc.' })
  @MaxLength(20, { message: 'Số điện thoại tối đa 20 ký tự.' })
  @Matches(/^\d{10,12}$/, {
    message: 'Số điện thoại phải gồm từ 10 đến 12 chữ số.',
  })
  receiverPhone!: string;

  @Transform(trimString)
  @IsString({ message: 'Địa chỉ giao hàng không hợp lệ.' })
  @IsNotEmpty({ message: 'Địa chỉ giao hàng là bắt buộc.' })
  @MaxLength(1000, { message: 'Địa chỉ giao hàng tối đa 1000 ký tự.' })
  shippingAddress!: string;

  @Transform(trimString)
  @IsString({ message: 'Ghi chú không hợp lệ.' })
  @IsNotEmpty({ message: 'Ghi chú đơn hàng là bắt buộc.' })
  @MaxLength(1000, { message: 'Ghi chú tối đa 1000 ký tự.' })
  note!: string;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ExpectedOrderItemDto)
  expectedItems?: ExpectedOrderItemDto[];
}
