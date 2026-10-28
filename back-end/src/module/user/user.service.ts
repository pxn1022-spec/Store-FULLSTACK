import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UserService {
  constructor(private readonly userPrisma: PrismaService) {}
  // Đăng ký
  async create(createData: CreateUserDto) {
    const hashPass = await bcrypt.hash(createData.password, 10);
    const existingUser = await this.userPrisma.users.findFirst({
      where: {
        OR: [{ email: createData.email }, { username: createData.username }],
      },
    });

    if (existingUser) {
      throw new ConflictException('Email hoặc username đã tồn tại');
    }
    const existingPhone = await this.userPrisma.users.findUnique({
      where: { phone: createData.phone },
    });

    if (existingUser) {
      throw new ConflictException('Gmail hoặc tên tài khoản đã tồn tại ');
    } else if (existingPhone) {
      throw new ConflictException('Số điện thoại đã được đăng ký');
    }

    return this.userPrisma.users.create({
      data: {
        username: createData.username,
        password: hashPass,
        email: createData.email,
        full_name: createData.full_name,
        phone: createData.phone,
        gender: createData.gender,
        birthday: new Date(createData.birthday),
        created_at: new Date(),
        updated_at: new Date(),
      },
    });
  }
  // Đăng nhập
  async checkUser(PlaintextPassword: string, hashPassword: string) {
    return await bcrypt.compare(PlaintextPassword, hashPassword);
  }

  async findByUsername(username: string) {
    return this.userPrisma.users.findFirst({
      where: {
        OR: [{ username: username }, { phone: username }],
      },
    });
  }
  async findById(id: number) {
    return this.userPrisma.users.findUnique({
      where: {
        id,
      },
    });
  }
}
