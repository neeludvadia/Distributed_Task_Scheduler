import { worker, redlockService } from './index';

/**
 * Graceful Shutdown Logic
 * When we kill the Node.js process (e.g. hitting Ctrl+C, or Docker restarting),
 * we don't want to kill the worker while it's in the middle of a job!
 */
const gracefulShutdown = async (signal: string) => {
  console.log(`\n[Shutdown] Received ${signal}, closing worker gracefully...`);

  try {
    // 1. Tell the worker to stop accepting new jobs and finish active ones
    await worker.close();
    console.log('[Shutdown] Worker stopped and connection closed.');

    // 2. Disconnect the Redlock Redis client
    await redlockService.disconnect();
    console.log('[Shutdown] Redlock client disconnected.');

    // 3. Exit the Node process safely
    process.exit(0);
  } catch (err) {
    console.error('[Shutdown] Error during shutdown:', err);
    process.exit(1);
  }
};

// Listen for termination signals
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

