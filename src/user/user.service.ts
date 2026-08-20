import { Injectable } from '@nestjs/common';
import { Role, User } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';
@Injectable()
export class UserService {
  constructor(private readonly prisma: PrismaService) {}
  async createUser(data: {
    email: string;
    password: string;
    otp: string;
    otpExpiry: Date;
  }) {
    return await this.prisma.user.create({
      data: { ...data, role: Role.ADMIN },
      select: {
        id: true,
        email: true,
        role: true,
      },
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findFirst({
      where: {
        email,
      },
    });
  }

  async getUsers(): Promise<
    {
      id: number;
      email: string;
      role: Role;
    }[]
  > {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
      },
    });
  }

  async getUserById(id: number): Promise<{
    id: number;
    email: string;
    role: Role;
  } | null> {
    return this.prisma.user.findUnique({
      select: {
        id: true,
        email: true,
        role: true,
      },
      where: {
        id,
      },
    });
  }
  async findById(id: number): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: {
        id,
      },
    });
  }
  async updateRefreshToken(userId: number, hashedRefreshToken: string) {
    return await this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        refreshToken: hashedRefreshToken,
      },
    });
  }

  async clearRefreshToken(userId: number) {
    return this.prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        refreshToken: null,
      },
    });
  }
}
