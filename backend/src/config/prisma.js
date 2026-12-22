// Single Prisma Client instance, plus a connection helper with retries.
const { PrismaClient } = require('@prisma/client');
const env = require('./env');

const prisma = new PrismaClient();

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The database can take a while to be ready when everything starts with Docker Compose.
async function connectWithRetry(maxRetries = env.dbMaxRetries, delayMs = env.dbRetryDelayMs) {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      await prisma.$connect();
      await prisma.$queryRaw`SELECT 1`;
      console.log(`[db] Connected to MySQL (attempt ${attempt})`);
      return;
    } catch (err) {
      console.warn(`[db] Attempt ${attempt}/${maxRetries} failed: ${err.message}`);
      if (attempt === maxRetries) throw err;
      await sleep(delayMs);
    }
  }
}

module.exports = { prisma, connectWithRetry };
