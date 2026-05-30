const express = require('express');
const { optionalAuth } = require('../middleware/auth');
const User = require('../models/User');
const Repository = require('../models/Repository');
const Activity = require('../models/Activity');

const router = express.Router();

// GET /api/portfolio/:username - Public portfolio
router.get('/:username', optionalAuth, async (req, res) => {
  const user = await User.findOne({ username: req.params.username.toLowerCase() })
    .select('-githubAccessToken -email');

  if (!user) return res.status(404).json({ error: 'Portfolio not found' });
  if (!user.isPublic && req.user?._id?.toString() !== user._id.toString()) {
    return res.status(403).json({ error: 'This portfolio is private' });
  }

  res.json({ user });
});

// GET /api/portfolio/:username/repos - Public repos
router.get('/:username/repos', optionalAuth, async (req, res) => {
  const user = await User.findOne({ username: req.params.username.toLowerCase() });
  if (!user) return res.status(404).json({ error: 'User not found' });

  if (!user.isPublic && req.user?._id?.toString() !== user._id.toString()) {
    return res.status(403).json({ error: 'Private portfolio' });
  }

  const repos = await Repository.find({
    userId: user._id,
    hidden: { $ne: true },
    isFork: { $ne: true }
  }).sort({ featured: -1, impactScore: -1 }).limit(50);

  res.json({ repos });
});

// GET /api/portfolio/:username/timeline - Activity timeline
router.get('/:username/timeline', optionalAuth, async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const user = await User.findOne({ username: req.params.username.toLowerCase() });
  if (!user) return res.status(404).json({ error: 'User not found' });

  const activities = await Activity.find({ userId: user._id })
    .sort({ date: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .populate('repositoryId', 'name language');

  const total = await Activity.countDocuments({ userId: user._id });
  res.json({ activities, total, page: Number(page), pages: Math.ceil(total / limit) });
});

// GET /api/portfolio/:username/stats - Stats summary
router.get('/:username/stats', optionalAuth, async (req, res) => {
  const user = await User.findOne({ username: req.params.username.toLowerCase() });
  if (!user) return res.status(404).json({ error: 'User not found' });

  const repoStats = await Repository.aggregate([
    { $match: { userId: user._id, hidden: { $ne: true } } },
    {
      $group: {
        _id: null,
        totalRepos: { $sum: 1 },
        totalStars: { $sum: '$stargazersCount' },
        totalCommits: { $sum: '$userCommitCount' },
        avgComplexity: { $avg: '$complexityScore' },
        languages: { $addToSet: '$language' }
      }
    }
  ]);

  res.json({
    proofScore: user.proofScore,
    stats: user.stats,
    repoStats: repoStats[0] || {}
  });
});

module.exports = router;
