import { Queue } from 'bullmq';
import { EnqueueOptions, ITaskQueue } from '../../domain/repositories/ITaskQueue';
import { Task } from '../../domain/entities/Task';
import { connectionOptions, defaultJobOptions, DEFAULT_QUEUE_NAME } from '../config/bullmq';

export class BullMQAdapter implements ITaskQueue {
  private queue: Queue;

  constructor(queueName: string = DEFAULT_QUEUE_NAME) {
    this.queue = new Queue(queueName, {
      connection: connectionOptions,
      defaultJobOptions,
    });
  }

  async enqueue(task: Task, options?: EnqueueOptions): Promise<string> {
    const job = await this.queue.add(
      task.type,
      {
        taskId: task.id,
        type: task.type,
        payload: task.payload,
      },
      {
        delay: options?.delay,
        priority: options?.priority,
        jobId: options?.jobId, // Ensures exact-once / idempotency based on domain Task ID
      }
    );

    if (!job.id) {
      throw new Error(`Failed to enqueue task ${task.id} into BullMQ`);
    }

    return job.id;
  }
}
