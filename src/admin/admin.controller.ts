import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';
import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  UseInterceptors,
} from '@nestjs/common';
import { Role } from '@prisma/client';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { AdminService } from './admin.service';
@Controller('admin')
@Roles(Role.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get()
  getMe() {
    return {
      message: 'YOu have admin access',
    };
  }

  @Get('users')
  getUsers() {
    return this.adminService.getUsers();
  }

  @Get('users/:id')
  @UseInterceptors(CacheInterceptor)
  @CacheTTL(5 * 60 * 1000)
  getUserById(@Param('id', ParseIntPipe) id: number) {
    console.log('Controller executed');
    return this.adminService.getUserByID(id);
  }
}
