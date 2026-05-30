const express = require('express');
const crypto = require('crypto');
const User = require('../models/User');
const Activity = require('../models/Activity');
const Repository = require('../models/Repository');
const logger = require('../utils/logger');

const router = express.Router();

// Verify GitHub webhook signature
const verifySignature = (req, secret) => {
  const sig = req.headers['x-hub-signature-256'];
  if (!sig) return false;
  const hmac = crypto.createHmac('sha256', secret);
  const digest = 'sha256=' + hmac.update(JSON.stringify(req.body)).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(digest));
};

// POST /api/webhooks/github
router.post('/github', express.json({ type: '*/*' }), async (req, res) => {
  const event = req.headers['x-github-event'];
  const payload = req.body;

  // Respond quickly
  res.status(200).json({ received: true });

  try {
    if (event === 'push') {
      const senderLogin = payload.sender?.login;
      if (!senderLogin) return;

      const user = await User.findOne({ username: senderLogin.toLowerCase() });
      if (!user) return;

      const repoFullName = payload.repository?.full_name;
      const repo = await Repository.findOne({ userId: user._id, fullName: repoFullName });
      if (!repo) return;

      // Process new commits
      const commits = payload.commits || [];
      for (const commit of commits.slice(0, 10)) {
        if (commit.author?.username !== senderLogin) continue;

        await Activity.findOneAndUpdate(
          { userId: user._id, sha: commit.id },
          {
            userId: user._id,
            repositoryId: repo._id,
            repoName: repo.name,
            repoFullName,
            type: 'commit',
            sha: commit.id,
            message: commit.message,
            additions: commit.added?.length || 0,
            deletions: commit.removed?.length || 0,
            filesChanged: (commit.added?.length || 0) + (commit.modified?.length || 0) + (commit.removed?.length || 0),
            url: commit.url,
            date: new Date(commit.timestamp)
          },
          { upsert: true }
        );
      }

      // Update repo commit count
      await Repository.findByIdAndUpdate(repo._id, {
        $inc: { userCommitCount: commits.length },
        pushedAt: new Date()
      });

      logger.info(`Webhook: processed ${commits.length} commits for ${senderLogin}/${repoFullName}`);
    }
  } catch (err) {
    logger.error('Webhook processing error:', err.message);
  }
});

module.exports = router;
