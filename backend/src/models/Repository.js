const mongoose = require('mongoose');

const commitSchema = new mongoose.Schema({
  sha: String,
  message: String,
  date: Date,
  additions: Number,
  deletions: Number,
  filesChanged: Number,
  url: String
}, { _id: false });

const repositorySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  githubId: { type: Number, required: true },
  name: { type: String, required: true },
  fullName: { type: String, required: true },
  description: { type: String },
  url: { type: String },
  homepage: { type: String },
  isPrivate: { type: Boolean, default: false },
  isFork: { type: Boolean, default: false },
  isArchived: { type: Boolean, default: false },
  stargazersCount: { type: Number, default: 0 },
  forksCount: { type: Number, default: 0 },
  watchersCount: { type: Number, default: 0 },
  openIssuesCount: { type: Number, default: 0 },
  language: { type: String },
  languages: [{ name: String, bytes: Number, percentage: Number }],
  topics: [String],
  defaultBranch: { type: String, default: 'main' },
  createdAt: { type: Date },
  updatedAt: { type: Date },
  pushedAt: { type: Date },

  // Contribution stats (user-specific)
  userCommitCount: { type: Number, default: 0 },
  userAdditions: { type: Number, default: 0 },
  userDeletions: { type: Number, default: 0 },
  recentCommits: [commitSchema],

  // AI-generated content
  aiNarrative: { type: String },
  aiKeyDecisions: [String],
  aiTechStack: [String],
  aiImpact: { type: String },
  aiLastGenerated: { type: Date },

  // Proof metrics
  complexityScore: { type: Number, default: 0, min: 0, max: 100 },
  contributionScore: { type: Number, default: 0, min: 0, max: 100 },
  impactScore: { type: Number, default: 0, min: 0, max: 100 },

  // Display settings
  featured: { type: Boolean, default: false },
  displayOrder: { type: Number, default: 0 },
  hidden: { type: Boolean, default: false },

  lastSyncedAt: { type: Date }
}, {
  timestamps: true
});

repositorySchema.index({ userId: 1, githubId: 1 }, { unique: true });
repositorySchema.index({ userId: 1, featured: -1, impactScore: -1 });
repositorySchema.index({ userId: 1, hidden: 1 });

const Repository = mongoose.model('Repository', repositorySchema);
module.exports = Repository;
