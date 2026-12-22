// Entry point: connects to the database (with retries) and starts the HTTP server.
const env = require('./config/env');
const { prisma, connectWithRetry } = require('./config/prisma');
const { createApp } = require('./app');
const notificationClient = require('./services/notification.client');

async function main() {
  await connectWithRetry();

  const app = createApp({
    patientRepo: require('./repositories/patient.repository')(prisma),
    doctorRepo: require('./repositories/doctor.repository')(prisma),
    appointmentRepo: require('./repositories/appointment.repository')(prisma),
    notifier: notificationClient(env.notificationsUrl),
  });

  const server = app.listen(env.port, () => console.log(`[api] Listening on port ${env.port}`));

  const shutdown = async () => {
    server.close();
    await prisma.$disconnect();
    process.exit(0);
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
}

main().catch((err) => {
  console.error('[api] Could not start:', err.message);
  process.exit(1);
});
