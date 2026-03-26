/**
 * Domain Interface for a Distributed Lock Service.
 * Any infrastructure we swap in (Redlock, ZooKeeper, etc.) MUST adhere to this contract.
 */
export interface ILockService {
  /**
   * Acquire a distributed lock on `resource` with a given TTL in ms.
   * Throws if the lock cannot be acquired.
   */
  acquire(resource: string, ttl: number): Promise<unknown>;

  /**
   * Release a previously acquired lock.
   */
  release(lock: unknown): Promise<void>;

  /**
   * Gracefully disconnect the underlying lock client.
   */
  disconnect(): Promise<void>;
}
