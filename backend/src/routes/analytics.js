const express = require('express');
const { protect } = require('../middleware/auth');
const Activity = require('../models/Activity');
const Repository = require('../models/Repository');

const router = express.Router();

// GET /api/analytics/contribution-heatmap - For the current user
router.get('/contribution-heatmap', protect, async (req, res) => {
  const year = parseInt(req.query.year) || new Date().getFullYear();
  const start = new Date(`${year}-01-01`);
  const end = new Date(`${year}-12-31`);

  const activities = await Activity.aggregate([
    {
      $match: {
        userId: req.user._id,
        type: 'commit',
        date: { $gte: start, $lte: end }
      }
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
        count: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  const heatmap = {};
  activities.forEach(a => { heatmap[a._id] = a.count; });

  res.json({ heatmap, year });
});

// GET /api/analytics/language-breakdown
router.get('/language-breakdown', protect, async (req, res) => {
  const repos = await Repository.find({ userId: req.user._id, hidden: { $ne: true } });

  const langMap = {};
  repos.forEach(repo => {
    repo.languages?.forEach(lang => {
      langMap[lang.name] = (langMap[lang.name] || 0) + lang.bytes;
    });
  });

  const total = Object.values(langMap).reduce((a, b) => a + b, 0);
  const breakdown = Object.entries(langMap)
    .map(([name, bytes]) => ({ name, bytes, percentage: Math.round((bytes / total) * 100) }))
    .sort((a, b) => b.bytes - a.bytes)
    .slice(0, 10);

  res.json({ breakdown });
});

// GET /api/analytics/commit-frequency
router.get('/commit-frequency', protect, async (req, res) => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const frequency = await Activity.aggregate([
    {
      $match: {
        userId: req.user._id,
        type: 'commit',
        date: { $gte: thirtyDaysAgo }
      }
    },
    {
      $group: {
        _id: { $dayOfWeek: '$date' },
        count: { $sum: 1 }
      }
    }
  ]);

  res.json({ frequency });
});

module.exports = router;
