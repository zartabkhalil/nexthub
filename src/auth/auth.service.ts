import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import type { Cache } from 'cache-manager';
import { randomUUID } from 'crypto';
import { writeFile } from 'fs/promises';
import { extname } from 'path';
import { generateOtp } from 'src/common/utils/otp.util';
import { EmailService } from 'src/email/email.service';
import { UserService } from 'src/user/user.service';
import { RegisterDto } from './dto/register.dto';
import { AuthenticatedUser } from './types/authenticated-user.type';
@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UserService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly emailService: EmailService,
    @Inject(CACHE_MANAGER) private readonly cacheManger: Cache,
  ) {}
  async login(user: AuthenticatedUser) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = await this.jwtService.signAsync(payload);
    const refreshToken = await this.jwtService.signAsync(
      {
        sub: user.id,
        emai: user.email,
        role: user.role,
      },
      {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: '7d',
      },
    );

    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    const data = await this.usersService.updateRefreshToken(
      user.id,
      hashedRefreshToken,
    );
    return {
      accessToken,

      ...data,
      refreshToken,
    };
  }

  async register(body: RegisterDto) {
    const hashedPassword = await bcrypt.hash(body.password, 10);
    const { otp, otpExpiry } = generateOtp();
    const user = await this.usersService.createUser({
      email: body.email,
      password: hashedPassword,
      otp,
      otpExpiry,
    });

    return user;
  }

  async updateRefreshToken(user: AuthenticatedUser) {
    const payload = {
      sub: user.id,
      email: user.email,
    };

    const accessToken = await this.jwtService.signAsync(payload);
    const refreshToken = await this.jwtService.signAsync(
      {
        sub: user.id,
        emai: user.email,
      },
      {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: '7d',
      },
    );

    const hashedRefreshToken = await bcrypt.hash(refreshToken, 10);
    await this.usersService.updateRefreshToken(user.id, hashedRefreshToken);
    return {
      accessToken,

      refreshToken,
    };
  }

  async logout(userId: number) {
    return await this.usersService.clearRefreshToken(userId);
  }
  async updateProfile(userId: number) {
    return await this.usersService.clearRefreshToken(userId);
  }

  async saveProfileImage(file: Express.Multer.File) {
    const filename = `${randomUUID()}${extname(file.originalname)}`;

    const filepath = `./uploads/profile/${filename}`;

    await writeFile(filepath, file.buffer);

    return {
      filename,
      filepath,
    };
  }
  async updateName(id: number) {
    const key = `/admin/users/${id}`;
    console.log(key);
    return await this.cacheManger.del(key);
  }
  async sendWelcome() {
    return this.emailService.sendWelcomEmail();
  }
}
