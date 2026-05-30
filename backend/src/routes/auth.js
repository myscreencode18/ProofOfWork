const express = require('express');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const logger = require('../utils/logger');

const router = express.Router();

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// GET /api/auth/github - Redirect to GitHub OAuth
router.get('/github', (req, res) => {
  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID,
    redirect_uri: process.env.GITHUB_REDIRECT_URI,
    scope: 'read:user user:email repo',
    state: Math.random().toString(36).substring(7)
  });
  res.redirect(`https://github.com/login/oauth/authorize?${params}`);
});

// GET /api/auth/github/callback - GitHub OAuth callback
router.get('/github/callback', async (req, res) => {
  const { code } = req.query;

  if (!code) {
    return res.redirect(`${process.env.FRONTEND_URL}/auth/error?message=No code provided`);
  }

  try {
    // Exchange code for access token
    const tokenRes = await axios.post(
      'https://github.com/login/oauth/access_token',
      {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: process.env.GITHUB_REDIRECT_URI
      },
      { headers: { Accept: 'application/json' } }
    );

    const { access_token } = tokenRes.data;
    if (!access_token) throw new Error('No access token received');

    // Fetch GitHub user
    const userRes = await axios.get('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${access_token}` }
    });
    const ghUser = userRes.data;

    // Upsert user
    let user = await User.findOne({ githubId: String(ghUser.id) });

    if (user) {
      user.githubAccessToken = access_token;
      user.avatar = ghUser.avatar_url;
      user.name = ghUser.name;
      user.bio = ghUser.bio;
      user.location = ghUser.location;
      user.company = ghUser.company;
      user.githubUrl = ghUser.html_url;
      user.website = ghUser.blog;
      await user.save();
    } else {
      // Create new user
      const username = ghUser.login.toLowerCase().replace(/[^a-z0-9-_]/g, '');
      let finalUsername = username;
      let suffix = 1;
      while (await User.findOne({ username: finalUsername })) {
        finalUsername = `${username}${suffix++}`;
      }

      user = await User.create({
        githubId: String(ghUser.id),
        username: finalUsername,
        name: ghUser.name,
        email: ghUser.email,
        avatar: ghUser.avatar_url,
        bio: ghUser.bio,
        location: ghUser.location,
        company: ghUser.company,
        githubUrl: ghUser.html_url,
        website: ghUser.blog,
        githubAccessToken: access_token
      });
    }

    const token = generateToken(user._id);
    res.redirect(`${process.env.FRONTEND_URL}/auth/callback?token=${token}`);

  } catch (err) {
    logger.error('GitHub OAuth error:', err.message);
    res.redirect(`${process.env.FRONTEND_URL}/auth/error?message=${encodeURIComponent(err.message)}`);
  }
});

// GET /api/auth/me
router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user });
});

// POST /api/auth/logout
router.post('/logout', protect, (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

// POST /api/auth/refresh - Not needed with JWT but for completeness
router.post('/refresh', protect, (req, res) => {
  const token = generateToken(req.user._id);
  res.json({ token });
});

module.exports = router;
