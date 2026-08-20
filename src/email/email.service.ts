import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { Queue } from 'bullmq';

@Injectable()
export class EmailService {
  constructor(
    @InjectQueue('email')
    private readonly emailQuer: Queue,
  ) {}

  async sendWelcomEmail(userId: number = 1) {
    // await this.emailQuer.addBulk(
    //   Array.from({ length: 20 }, (_, index) => ({
    //     name: 'welcome-email',
    //     data: {
    //       userId: index + 1,
    //     },
    //   })),
    // );

    for (let i = 1; i <= 10; i++) {
      await this.emailQuer.add(
        'Welcom-email',
        {
          userId,
        },
        {
          priority: 1,
          attempts: 3,
          backoff: {
            type: 'fixed',
            delay: 5000,
          },
          removeOnComplete: 10,
          removeOnFail: 500,
        },
      );
    }

    return {
      message: 'Email job added to queue',
    };
  }
}
