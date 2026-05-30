const express = require('express');
const { protect } = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// GET /api/users/me
router.get('/me', protect, async (req, res) => {
  const user = await User.findById(req.user._id).select('-githubAccessToken');
  res.json({ user });
});

// PATCH /api/users/me - Update profile
router.patch('/me', protect, async (req, res) => {
  const allowed = ['name', 'bio', 'location', 'website', 'company', 'isPublic'];
  const updates = {};
  allowed.forEach(field => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true })
    .select('-githubAccessToken');
  res.json({ user });
});

// GET /api/users/search - Search public users
router.get('/search', async (req, res) => {
  const { q, page = 1, limit = 10 } = req.query;
  if (!q) return res.json({ users: [] });

  const users = await User.find({
    isPublic: true,
    $or: [
      { username: { $regex: q, $options: 'i' } },
      { name: { $regex: q, $options: 'i' } }
    ]
  })
    .select('username name avatar proofScore stats')
    .sort({ 'proofScore.overall': -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({ users });
});

module.exports = router;
