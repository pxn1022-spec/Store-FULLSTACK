import {
  IsDateString,
  IsEmail,
  IsPhoneNumber,
  IsString,
  IsEnum,
  IsOptional,
} from 'class-validator';

export class CreateUserDto {
  @IsString()
  username!: string;
  @IsEmail()
  email!: string;
  @IsString()
  password!: string;
  @IsString()
  full_name!: string;
  @IsPhoneNumber('VN')
  phone!: string;
  @IsOptional()
  @IsEnum(['Male', 'Female', 'Other'])
  gender?: 'Male' | 'Female' | 'Other';
  @IsDateString()
  birthday!: string;
}
