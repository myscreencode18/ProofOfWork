const Redis = require('ioredis');
const logger = require('./logger');

let client = null;

const getRedis = () => {
  if (!client) {
    client = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
      maxRetriesPerRequest: 3,
      lazyConnect: true,
      enableOfflineQueue: false
    });

    client.on('error', (err) => {
      logger.warn('Redis error (non-fatal):', err.message);
    });
  }
  return client;
};

const cache = {
  get: async (key) => {
    try {
      const val = await getRedis().get(key);
      return val ? JSON.parse(val) : null;
    } catch {
      return null;
    }
  },
  set: async (key, value, ttlSeconds = 300) => {
    try {
      await getRedis().setex(key, ttlSeconds, JSON.stringify(value));
    } catch {
      // Cache write failures are non-fatal
    }
  },
  del: async (key) => {
    try {
      await getRedis().del(key);
    } catch {}
  },
  flush: async (pattern) => {
    try {
      const keys = await getRedis().keys(pattern);
      if (keys.length > 0) await getRedis().del(...keys);
    } catch {}
  }
};

module.exports = { cache, getRedis };
