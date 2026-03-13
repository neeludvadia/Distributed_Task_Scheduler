import { Task } from '../entities/Task';

export interface EnqueueOptions {
  delay?: number;
  priority?: number;
  jobId?: string; // For idempotency
}

/**
 * Domain Interface for our Task Queue.
 * Any infrastructure we swap in (BullMQ, RabbitMQ, SQS) MUST adhere to this contract.
 */
export interface ITaskQueue {
  enqueue(task: Task, options?: EnqueueOptions): Promise<string>;
}
