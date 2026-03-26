import { Job } from 'bullmq';
import { ILockService } from '../../domain/services/ILockService';

const LOCK_TTL = 30_000; // 30 seconds

/**
 * Creates a processor function that wraps job execution with a Redlock distributed lock.
 * This ensures only one worker across the cluster can process a specific job at a time.
 */
export const createSendEmailProcessor = (lockService: ILockService) => {
  return async (job: Job) => {
    const lockResource = `lock:task:${job.id}`;
    let lock: unknown;

    try {
      // 1. Acquire the distributed lock
      lock = await lockService.acquire(lockResource, LOCK_TTL);

      // 2. Run the actual job logic
      console.log(`[Worker] Started SendEmail task (ID: ${job.id})`);
      console.log(`[Worker] Priority: ${job.opts.priority || 'Normal'} | Delay: ${job.opts.delay || 0}ms`);
      console.log(`[Worker] Email Payload:`, job.data.payload);

      // Simulate complex distributed work (sending an email)
      await new Promise((resolve) => setTimeout(resolve, 2000));

      console.log(`[Worker] SendEmail task (ID: ${job.id}) completed successfully.`);
    } finally {
      // 3. Always release the lock
      if (lock) {
        await lockService.release(lock);
      }
    }
  };
};
