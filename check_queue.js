const { Queue } = require('bullmq');
const IORedis = require('ioredis');

const connection = new IORedis({
  host: '127.0.0.1',
  port: 6379,
  maxRetriesPerRequest: null,
});

async function checkQueue() {
  const queue = new Queue('clean-distributed-queue', { connection });
  const counts = await queue.getJobCounts();
  console.log('Job counts:', counts);
  process.exit(0);
}

checkQueue().catch(err => {
  console.error(err);
  process.exit(1);
});
