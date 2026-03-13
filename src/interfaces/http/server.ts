import express from 'express';
import { ProcessTaskUseCase } from '../../application/use-cases/ProcessTaskUseCase';
import { BullMQAdapter } from '../../infrastructure/queue/bullmq-adapter';

const app = express();
app.use(express.json());

// 1. Instantiate our Infrastructure
const queueAdapter = new BullMQAdapter();
// 2. Inject it into our Application Use Case
const processTaskUseCase = new ProcessTaskUseCase(queueAdapter);

// --- Add BullMQ Dashboard ---
import { createBullBoard } from '@bull-board/api';
import { BullMQAdapter as BullBoardAdapter } from '@bull-board/api/bullMQAdapter';
import { ExpressAdapter } from '@bull-board/express';
import { Queue } from 'bullmq';
import { connectionOptions, DEFAULT_QUEUE_NAME } from '../../infrastructure/config/bullmq';

const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath('/admin/queues');

const adminQueue = new Queue(DEFAULT_QUEUE_NAME, { connection: connectionOptions });
createBullBoard({
  queues: [new BullBoardAdapter(adminQueue)],
  serverAdapter: serverAdapter,
});
app.use('/admin/queues', serverAdapter.getRouter());
// ----------------------------

// A simple endpoint to trigger a task! Our "Cashier" accepting orders.
app.post('/api/tasks', async (req, res) => {
  const { taskName, payload, delayMs, priority, customJobId } = req.body;

  if (!taskName) {
    res.status(400).json({ error: 'taskName is required.' });
    return;
  }

  try {
    // The Cashier strictly interacts with the Application Use-Case layer!
    const jobId = await processTaskUseCase.execute(taskName, payload, {
      delay: delayMs,
      priority: priority,
      jobId: customJobId
    });

    res.status(202).json({
      message: 'Task accepted and added to the queue via Clean Architecture!',
      jobId: jobId
    });
  } catch (err: any) {
    res.status(500).json({ error: 'Failed to enqueue task', details: err.message });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`[API] Server is running on http://localhost:${PORT}`);
  console.log(`[API] Clean Architecture Producer Ready`);
});
