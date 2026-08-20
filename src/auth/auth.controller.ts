import {
  Body,
  Controller,
  FileTypeValidator,
  Get,
  MaxFileSizeValidator,
  Param,
  ParseFilePipe,
  ParseIntPipe,
  Patch,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { AuthenticatedUser } from 'src/auth/types/authenticated-user.type';
import { AuthService } from './auth.service';
import { CurrentUser } from './decorators/current-user.decorator';
import { Public } from './decorators/public-decorator';
import { RegisterDto } from './dto/register.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { RefreshTokenGuard } from './guards/refresh-token.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMe(@CurrentUser() req: AuthenticatedUser) {
    return {
      message: 'YOu can acess me',
    };
  }

  @Public()
  @UseGuards(LocalAuthGuard)
  @Post('login')
  // async login(@Request() req: AuthRequest) {
  async login(@CurrentUser() req: AuthenticatedUser) {
    return await this.authService.login(req);
  }

  @Post('register')
  async register(@Body() body: RegisterDto) {
    const data = await this.authService.register(body);
    return {
      message: 'Registration successful',
      data,
    };
  }

  @Post('refresh-token')
  @UseGuards(RefreshTokenGuard)
  async refreshToken(@CurrentUser() req: AuthenticatedUser) {
    return await this.authService.updateRefreshToken(req);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  async logout(@CurrentUser() req: AuthenticatedUser) {
    await this.authService.logout(req.id);
    return {
      message: 'Logged out successfully',
    };
  }

  @Patch('update-profile')
  @UseGuards(JwtAuthGuard)
  @UseInterceptors(FileInterceptor('profileImage'))
  async updateProfile(
    @CurrentUser() req: AuthenticatedUser,
    @UploadedFile(
      new ParseFilePipe({
        fileIsRequired: true,
        validators: [
          new FileTypeValidator({
            fileType: /(jpg|jpeg|png)$/,
          }),
          new MaxFileSizeValidator({
            maxSize: 5 * 1024 * 1024,
          }),
        ],
      }),
    )
    file: Express.Multer.File,
  ) {
    return await this.authService.saveProfileImage(file);
  }

  @Patch('update-name/:id')
  updateName(@Param('id', ParseIntPipe) id: number) {
    return this.authService.updateName(id);
  }

  @Get('send-welcome')
  @Public()
  sendWelcom() {
    return this.authService.sendWelcome();
  }
}
