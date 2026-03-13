/**
 * Domain Entity representing a Task/Job in our system.
 * This has no dependencies on BullMQ, Redis, or Express.
 */
export class Task {
  constructor(
    public readonly id: string,
    public readonly type: string,
    public readonly payload: any,
  ) { }
}
