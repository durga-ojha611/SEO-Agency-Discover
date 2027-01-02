import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadsDir = path.resolve(__dirname, '../uploads');

async function start() {
  fs.mkdirSync(uploadsDir, { recursive: true });
  await connectDB();
  console.log('[DB] Connected to MongoDB (database: seo_agency)');

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`[Server] SEO Agency API listening on http://localhost:${env.port}`);
  });

  server.on('error', (err) => {
    if (err?.code === 'EADDRINUSE') {
      console.error(
        `[Startup Error] Port ${env.port} is already in use. Stop the process using port ${env.port} or change PORT in backend/.env.`
      );
    } else {
      console.error('[Server Error]', err);
    }
    disconnectDB().finally(() => process.exit(1));
  });

  const shutdown = (signal) => {
    console.log(`[Server] Received ${signal}, shutting down gracefully...`);
    const forceExit = setTimeout(() => {
      console.warn('[Server] Forcing exit after shutdown timeout.');
      process.exit(0);
    }, 5000);
    forceExit.unref?.();

    server.close(async () => {
      clearTimeout(forceExit);
      await disconnectDB().catch(() => {});
      process.exit(0);
    });

    // Close keep-alive & open SSE connections so restarts never hang
    if (typeof server.closeIdleConnections === 'function') {
      server.closeIdleConnections();
    }
    if (typeof server.closeAllConnections === 'function') {
      server.closeAllConnections();
    }
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch(async (err) => {
  console.error('[Startup Error]', err);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
