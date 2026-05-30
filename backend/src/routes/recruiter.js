const express = require('express');
const { protect, optionalAuth } = require('../middleware/auth');
const { generateRecruiterInsights } = require('../services/aiService');
const User = require('../models/User');
const Repository = require('../models/Repository');

const router = express.Router();

// GET /api/recruiter/:username/insights - AI recruiter view
router.get('/:username/insights', optionalAuth, async (req, res) => {
  const user = await User.findOne({ username: req.params.username.toLowerCase() });
  if (!user) return res.status(404).json({ error: 'User not found' });
  if (!user.isPublic) return res.status(403).json({ error: 'Private profile' });

  const repos = await Repository.find({ userId: user._id, hidden: { $ne: true } })
    .sort({ impactScore: -1 })
    .limit(10);

  const insights = await generateRecruiterInsights(user, repos);

  res.json({
    user: {
      username: user.username,
      name: user.name,
      avatar: user.avatar,
      bio: user.bio,
      proofScore: user.proofScore,
      stats: user.stats,
      githubUrl: user.githubUrl
    },
    topRepos: repos.slice(0, 3),
    insights
  });
});

// GET /api/recruiter/leaderboard - Top developers
router.get('/leaderboard', async (req, res) => {
  const { language, limit = 20 } = req.query;
  const query = { isPublic: true, 'proofScore.overall': { $gt: 0 } };

  if (language) {
    query['stats.languages.name'] = language;
  }

  const users = await User.find(query)
    .select('username name avatar proofScore stats bio')
    .sort({ 'proofScore.overall': -1 })
    .limit(Number(limit));

  res.json({ users });
});

module.exports = router;
