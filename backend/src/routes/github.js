const express = require('express');
const { protect } = require('../middleware/auth');
const { syncUserData } = require('../services/syncService');
const { generateProjectNarrative } = require('../services/aiService');
const Repository = require('../models/Repository');
const User = require('../models/User');
const logger = require('../utils/logger');

const router = express.Router();

// POST /api/github/sync - Trigger full sync
router.post('/sync', protect, async (req, res) => {
  const user = req.user;

  if (user.syncStatus === 'syncing') {
    return res.status(409).json({ error: 'Sync already in progress' });
  }

  // Respond immediately, run sync in background
  res.json({ message: 'Sync started', syncStatus: 'syncing' });

  try {
    await syncUserData(user._id);
    logger.info(`Background sync completed for ${user.username}`);
  } catch (err) {
    logger.error(`Background sync failed for ${user.username}:`, err.message);
  }
});

// GET /api/github/sync/status
router.get('/sync/status', protect, async (req, res) => {
  const user = await User.findById(req.user._id).select('syncStatus syncError lastSyncedAt');
  res.json(user);
});

// GET /api/github/repos
router.get('/repos', protect, async (req, res) => {
  const { page = 1, limit = 20, sort = '-impactScore', showForks = 'false', search } = req.query;

  const query = { userId: req.user._id, hidden: { $ne: true } };
  if (showForks === 'false') query.isFork = { $ne: true };
  if (search) query.name = { $regex: search, $options: 'i' };

  const repos = await Repository.find(query)
    .sort(sort)
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const total = await Repository.countDocuments(query);

  res.json({ repos, total, page: Number(page), pages: Math.ceil(total / limit) });
});

// GET /api/github/repos/:id
router.get('/repos/:id', protect, async (req, res) => {
  const repo = await Repository.findOne({ _id: req.params.id, userId: req.user._id });
  if (!repo) return res.status(404).json({ error: 'Repository not found' });
  res.json(repo);
});

// PATCH /api/github/repos/:id - Update repo settings
router.patch('/repos/:id', protect, async (req, res) => {
  const { featured, hidden, displayOrder } = req.body;
  const update = {};
  if (typeof featured === 'boolean') update.featured = featured;
  if (typeof hidden === 'boolean') update.hidden = hidden;
  if (typeof displayOrder === 'number') update.displayOrder = displayOrder;

  const repo = await Repository.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    update,
    { new: true }
  );
  if (!repo) return res.status(404).json({ error: 'Repository not found' });
  res.json(repo);
});

// POST /api/github/repos/:id/generate-narrative - Generate AI narrative
router.post('/repos/:id/generate-narrative', protect, async (req, res) => {
  const repo = await Repository.findOne({ _id: req.params.id, userId: req.user._id });
  if (!repo) return res.status(404).json({ error: 'Repository not found' });

  try {
    const aiData = await generateProjectNarrative(
      repo,
      repo.recentCommits || [],
      repo.languages || [],
      []
    );

    await Repository.findByIdAndUpdate(repo._id, {
      aiNarrative: aiData.narrative,
      aiKeyDecisions: aiData.keyDecisions,
      aiTechStack: aiData.techStack,
      aiImpact: aiData.impact,
      aiLastGenerated: new Date()
    });

    res.json({ success: true, aiData });
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate narrative' });
  }
});

module.exports = router;
