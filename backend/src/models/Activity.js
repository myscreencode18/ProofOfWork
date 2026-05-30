const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  repositoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Repository' },
  repoName: { type: String },
  repoFullName: { type: String },

  type: {
    type: String,
    enum: ['commit', 'pull_request', 'issue', 'release', 'fork', 'star', 'review', 'comment'],
    required: true
  },

  // Commit specific
  sha: { type: String },
  message: { type: String },
  additions: { type: Number, default: 0 },
  deletions: { type: Number, default: 0 },
  filesChanged: { type: Number, default: 0 },

  // PR specific
  prNumber: { type: Number },
  prTitle: { type: String },
  prState: { type: String, enum: ['open', 'closed', 'merged'] },
  prMerged: { type: Boolean },

  // Issue specific
  issueNumber: { type: Number },
  issueTitle: { type: String },
  issueState: { type: String, enum: ['open', 'closed'] },

  url: { type: String },
  date: { type: Date, required: true, index: true },

  // AI enrichment
  aiSummary: { type: String },
  significance: { type: String, enum: ['low', 'medium', 'high'] }
}, {
  timestamps: true
});

activitySchema.index({ userId: 1, date: -1 });
activitySchema.index({ userId: 1, type: 1, date: -1 });

const Activity = mongoose.model('Activity', activitySchema);
module.exports = Activity;
