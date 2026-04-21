import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';

import config from './config/index.js';
import { connectDatabase } from './config/database.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFound } from './middleware/validation.js';
import { initializeSocket } from './websocket/index.js';

import authRoutes from './routes/auth.js';
import instanceRoutes from './routes/instances.js';
import contactRoutes from './routes/contacts.js';
import messageRoutes from './routes/messages.js';
import promptRoutes from './routes/prompts.js';
import workflowRoutes from './routes/workflows.js';
import broadcastRoutes from './routes/broadcasts.js';
import analyticsRoutes from './routes/analytics.js';
import webhookRoutes from './routes/webhook.js';

const app = express();
const httpServer = createServer(app);

app.use(helmet());
app.use(cors({
  origin: config.frontend.url,
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

app.use('/api', apiLimiter);

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/instances', instanceRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/prompts', promptRoutes);
app.use('/api/workflows', workflowRoutes);
app.use('/api/broadcasts', broadcastRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/webhook', webhookRoutes);

app.use(notFound);
app.use(errorHandler);

async function startServer() {
  try {
    await connectDatabase();

    initializeSocket(httpServer);

    httpServer.listen(config.port, () => {
      console.log(`
╔══════════════════════════════════════════════════════╗
║                                                      ║
║   🚀 WhatsApp SaaS Platform Server                  ║
║                                                      ║
║   Server running on: http://localhost:${config.port}          ║
║   Environment: ${config.nodeEnv}                            ║
║                                                      ║
╚══════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

process.on('unhandledRejection', (error) => {
  console.error('Unhandled rejection:', error);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
  process.exit(1);
});

startServer();
