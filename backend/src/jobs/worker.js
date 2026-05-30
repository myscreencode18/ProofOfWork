require('dotenv').config();
const Bull = require('bull');
const { syncUserData } = require('../services/syncService');
const { generateProjectNarrative } = require('../services/aiService');
const Repository = require('../models/Repository');
const mongoose = require('mongoose');
const logger = require('../utils/logger');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/proofwork')
  .then(() => logger.info('Worker: MongoDB connected'))
  .catch(err => { logger.error('Worker: MongoDB error', err); process.exit(1); });

const redisConfig = { redis: process.env.REDIS_URL || 'redis://localhost:6379' };

// ─── Sync Queue ───────────────────────────────────────────────────────────────
const syncQueue = new Bull('github-sync', redisConfig);

syncQueue.process(async (job) => {
  const { userId } = job.data;
  logger.info(`[sync-queue] Processing sync for userId: ${userId}`);
  await syncUserData(userId);
  return { success: true };
});

syncQueue.on('completed', (job) => logger.info(`[sync-queue] Job ${job.id} completed`));
syncQueue.on('failed', (job, err) => logger.error(`[sync-queue] Job ${job.id} failed: ${err.message}`));

// ─── Narrative Queue ──────────────────────────────────────────────────────────
const narrativeQueue = new Bull('ai-narrative', redisConfig);

narrativeQueue.process(async (job) => {
  const { repoId } = job.data;
  const repo = await Repository.findById(repoId);
  if (!repo) throw new Error(`Repo ${repoId} not found`);

  const aiData = await generateProjectNarrative(repo, repo.recentCommits || [], repo.languages || [], []);
  await Repository.findByIdAndUpdate(repoId, {
    aiNarrative: aiData.narrative,
    aiKeyDecisions: aiData.keyDecisions,
    aiTechStack: aiData.techStack,
    aiImpact: aiData.impact,
    aiLastGenerated: new Date()
  });
  return { success: true };
});

narrativeQueue.on('completed', (job) => logger.info(`[narrative-queue] Job ${job.id} completed`));
narrativeQueue.on('failed', (job, err) => logger.error(`[narrative-queue] Job ${job.id} failed: ${err.message}`));

// Export queues for use in routes
module.exports = { syncQueue, narrativeQueue };

logger.info('🔧 Worker running. Listening for jobs...');
