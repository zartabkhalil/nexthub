import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}
  async gethealth() {
    const users = await this.prisma.user.findMany({});
    return {
      status: 'ok',
      data: users,
    };
  }
}
