import { ConflictException, Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma.service';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { Prisma } from '../../generated/prisma/client.js';

@Injectable()
export class UserService {
  constructor(private readonly userPrisma: PrismaService) {}
  // Đăng ký
  async create(createData: CreateUserDto): Promise<void> {
    const hashPass = await bcrypt.hash(createData.password, 10);

    try {
      await this.userPrisma.users.create({
        data: {
          username: createData.username,
          password: hashPass,
          email: createData.email,
          full_name: createData.full_name,
          phone: createData.phone,
          gender: createData.gender,
          birthday: new Date(createData.birthday),
        },
        select: { id: true },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002' // mã lỗi trùng dữ liệu của Prisma
      ) {
        const target = error.meta?.target; // lấy lỗi của target đó vd:email or user

        const fields = Array.isArray(target) // kiểm tra target phải array không?
          ? target.join(' ') // nếu là array
          : String(target ?? '');

        if (fields.includes('email')) {
          throw new ConflictException('Email đã được đăng ký');
        }

        if (fields.includes('username')) {
          throw new ConflictException('Tên tài khoản đã tồn tại');
        }

        if (fields.includes('phone')) {
          throw new ConflictException('Số điện thoại đã được đăng ký');
        }

        throw new ConflictException('Thông tin đăng ký đã tồn tại');
      }

      throw error;
    }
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

  async findProfileById(id: number) {
    return this.userPrisma.users.findUnique({
      where: { id },
      select: {
        id: true,
        full_name: true,
        phone: true,
      },
    });
  }
}
