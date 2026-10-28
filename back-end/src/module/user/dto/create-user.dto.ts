import {
  IsDateString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  username!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(8, {
    message: 'Mật khẩu phải có ít nhất 8 ký tự.',
  })
  @Matches(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])/, {
    message:
      'Mật khẩu phải có chữ thường, chữ hoa, số và ký tự đặc biệt.',
  })
  password!: string;

  @IsString()
  @IsNotEmpty()
  full_name!: string;

  @IsString()
  @Matches(/^\d{10,12}$/, {
    message: 'Số điện thoại phải gồm từ 10 đến 12 chữ số.',
  })
  phone!: string;

  @IsOptional()
  @IsEnum(['Male', 'Female', 'Other'])
  gender?: 'Male' | 'Female' | 'Other';

  @IsDateString()
  birthday!: string;
}
