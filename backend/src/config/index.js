import dotenv from 'dotenv';
dotenv.config();

export default {
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',

  database: {
    url: process.env.DATABASE_URL || 'file:./dev.db'
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-key',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret',
    accessExpires: process.env.JWT_ACCESS_EXPIRES || '15m',
    refreshExpires: process.env.JWT_REFRESH_EXPIRES || '7d'
  },

  evolution: {
    apiUrl: process.env.EVOLUTION_API_URL || 'http://localhost:8080',
    apiKey: process.env.EVOLUTION_API_KEY || ''
  },

  openai: {
    apiKey: process.env.OPENAI_API_KEY || ''
  },

  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY || ''
  },

  frontend: {
    url: process.env.FRONTEND_URL || 'http://localhost:5173'
  },

  webhook: {
    baseUrl: process.env.WEBHOOK_BASE_URL || `http://localhost:${process.env.PORT || 3000}`
  },

  webhook: {
    baseUrl: process.env.WEBHOOK_BASE_URL || `http://localhost:${process.env.PORT || 3000}`
  },

  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100
  },

  broadcast: {
    defaultDelay: parseInt(process.env.DEFAULT_BROADCAST_DELAY) || 5,
    defaultBatchSize: parseInt(process.env.DEFAULT_BROADCAST_BATCH_SIZE) || 10
  },

  upload: {
    maxSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024,
    path: process.env.UPLOAD_PATH || './uploads'
  }
};
