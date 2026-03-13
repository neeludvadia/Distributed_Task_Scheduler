import IORedis from 'ioredis';
import { DefaultJobOptions } from 'bullmq';

// 1. Configure the connection details (using environment variables is best practice)
export const connectionOptions = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: parseInt(process.env.REDIS_PORT || '6379', 10),
  maxRetriesPerRequest: null, // Critical requirement for BullMQ
};

// 3. We define some sensible defaults for all our jobs
export const defaultJobOptions: DefaultJobOptions = {
  attempts: 3, // If a job fails, try it 3 more times automatically
  backoff: {
    type: 'exponential',
    delay: 1000, // Wait 1s, then 2s, then 4s between tries
  },
  removeOnComplete: true, // Don't let old jobs pile up in Redis
};

export const DEFAULT_QUEUE_NAME = 'clean-distributed-queue';

