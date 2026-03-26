import { Worker, Job } from 'bullmq';
import { connectionOptions, DEFAULT_QUEUE_NAME } from '../../infrastructure/config/bullmq';
import { RedlockService } from '../../infrastructure/lock/RedlockService';
import { createSendEmailProcessor } from './processor';

// 1. Instantiate the Redlock distributed lock service
export const redlockService = new RedlockService({
  host: connectionOptions.host,
  port: connectionOptions.port,
});

// 2. Create lock-aware processor
const processSendEmailTask = createSendEmailProcessor(redlockService);

/**
 * The Main Worker Loop
 * Listens to the queue and routes jobs to the correct processor.
 */
const jobRouter = async (job: Job) => {
  switch (job.data.type) {
    case 'SendEmail':
      return processSendEmailTask(job);
    default:
      console.warn(`[Worker] Unknown task type: ${job.data.type}`);
  }
};

export const worker = new Worker(DEFAULT_QUEUE_NAME, jobRouter, {
  connection: connectionOptions,
  concurrency: 5,
});

worker.on('failed', (job, err) => {
  console.error(`[Worker] Job ${job?.id} failed: ${err.message}`);
});

worker.on('error', (err) => {
  console.error(`[Worker] Redis error:`, err);
});

console.log('[Worker] Clean Architecture Distributed Worker started!');

// Attach the Graceful Shutdown logic
import './gracefulShutdown';

