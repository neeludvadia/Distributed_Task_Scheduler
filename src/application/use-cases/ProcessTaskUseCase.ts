import crypto from 'node:crypto';
import { ITaskQueue, EnqueueOptions } from '../../domain/repositories/ITaskQueue';
import { Task } from '../../domain/entities/Task';

/**
 * Application Use Case: Enqueue Task
 * 
 * Notice how this file imports NO third-party libraries!
 * It strictly uses the Domain entities and interfaces. 
 * This makes it 100% unit-testable without a real Redis server.
 */
export class ProcessTaskUseCase {
  constructor(private readonly taskQueue: ITaskQueue) { }

  async execute(type: string, payload: any, options?: EnqueueOptions): Promise<string> {
    // Generate a unique ID if one isn't provided for idempotency
    const taskId = options?.jobId || crypto.randomUUID();

    // Create the Domain Entity
    const task = new Task(taskId, type, payload);

    // Hand it off to whatever Infrastructure handles the queue
    const returnedJobId = await this.taskQueue.enqueue(task, options);

    return returnedJobId;
  }
}
