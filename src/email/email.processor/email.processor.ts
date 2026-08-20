import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';

@Processor('email', {
  concurrency: 3,
  limiter: {
    max: 2,
    duration: 1000,
  },
})
export class EmailProcessor extends WorkerHost {
  async process(job: Job, token?: string): Promise<{ success: boolean }> {
    console.log(`START ${job.id}`);

    await new Promise((resolve) => setTimeout(resolve, 5000));

    console.log(`FINISH ${job.id}`);

    return { success: true };
  }

  @OnWorkerEvent('active')
  onActive(job: Job) {
    console.log(`ACTIVE: ${job.id}`);
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    console.log(`COMPLETED: ${job.id}`);
  }
  @OnWorkerEvent('failed')
  onFailed(job: Job, error: Error) {
    console.log(`FAILED: ${job.id}`);
    console.log(`Reason: ${error.message}`);
  }
}
