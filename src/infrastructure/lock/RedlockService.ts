import Redlock, { Lock } from 'redlock';
import IORedis from 'ioredis';
import { ILockService } from '../../domain/services/ILockService';

/**
 * Infrastructure implementation of Distributed Locking using the Redlock algorithm.
 *
 * Redlock coordinates across one or more independent Redis nodes to provide
 * leader-election-grade mutual exclusion. Even with a single Redis node
 * it provides a clean acquire / release API with automatic TTL-based expiry.
 */
export class RedlockService implements ILockService {
  private redlock: Redlock;
  private client: IORedis;

  constructor(connectionOptions: { host: string; port: number }) {
    // Create a dedicated IORedis client for Redlock
    this.client = new IORedis({
      host: connectionOptions.host,
      port: connectionOptions.port,
    });

    // Initialize Redlock with the Redis client
    this.redlock = new Redlock([this.client], {
      // Retry configuration
      retryCount: 3,                // Try up to 3 times to acquire the lock
      retryDelay: 200,              // Wait 200ms between retries
      retryJitter: 100,             // Add up to 100ms of random jitter to avoid stampedes
      automaticExtensionThreshold: 500, // Auto-extend locks that are close to expiring
    });

    // Log Redlock errors (but don't crash — the caller handles acquire failures)
    this.redlock.on('error', (err) => {
      console.error('[Redlock] Client error:', err.message);
    });

    console.log('[Redlock] Service initialized.');
  }

  /**
   * Acquire a distributed lock on the given resource key.
   * @param resource  e.g. "lock:task:abc-123"
   * @param ttl       lock time-to-live in milliseconds (e.g. 30_000)
   * @returns         the Lock object (needed to release later)
   */
  async acquire(resource: string, ttl: number): Promise<Lock> {
    const lock = await this.redlock.acquire([resource], ttl);
    console.log(`[Redlock] Lock acquired for ${resource}`);
    return lock;
  }

  /**
   * Release a previously acquired lock.
   */
  async release(lock: unknown): Promise<void> {
    const redlockLock = lock as Lock;
    await redlockLock.release();
    console.log(`[Redlock] Lock released for ${redlockLock.resources.join(', ')}`);
  }

  /**
   * Gracefully disconnect the underlying Redis client.
   */
  async disconnect(): Promise<void> {
    // Redlock itself doesn't hold a connection — the IORedis client does
    await this.client.quit();
    console.log('[Redlock] Client disconnected.');
  }
}
