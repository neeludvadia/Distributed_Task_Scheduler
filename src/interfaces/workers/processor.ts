import { Job } from 'bullmq';

/**
 * Concrete implementation for handling 'SendEmail' jobs.
 * In a real app, this would use a mailer service (SendGrid, AWS SES).
 */
export const processSendEmailTask = async (job: Job) => {
  console.log(`[Worker] Started SendEmail task (ID: ${job.id})`);
  console.log(`[Worker] Priority: ${job.opts.priority || 'Normal'} | Delay: ${job.opts.delay || 0}ms`);
  console.log(`[Worker] Email Payload:`, job.data.payload);

  // Simulate complex distributed work (sending an email)
  await new Promise((resolve) => setTimeout(resolve, 2000));

  console.log(`[Worker] SendEmail task (ID: ${job.id}) completed successfully.`);
};
