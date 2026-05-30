const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  githubId: { type: String, unique: true, sparse: true },
  username: { type: String, required: true, unique: true, trim: true, lowercase: true },
  name: { type: String, trim: true },
  email: { type: String, trim: true, lowercase: true },
  avatar: { type: String },
  bio: { type: String, maxlength: 500 },
  location: { type: String },
  website: { type: String },
  company: { type: String },
  githubUrl: { type: String },
  githubAccessToken: { type: String, select: false },
  isPublic: { type: Boolean, default: true },
  plan: { type: String, enum: ['free', 'pro', 'enterprise'], default: 'free' },
  proofScore: {
    overall: { type: Number, default: 0, min: 0, max: 100 },
    consistency: { type: Number, default: 0, min: 0, max: 100 },
    complexity: { type: Number, default: 0, min: 0, max: 100 },
    collaboration: { type: Number, default: 0, min: 0, max: 100 },
    originality: { type: Number, default: 0, min: 0, max: 100 },
    lastCalculated: { type: Date }
  },
  stats: {
    totalCommits: { type: Number, default: 0 },
    totalRepos: { type: Number, default: 0 },
    totalStars: { type: Number, default: 0 },
    totalForks: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    currentStreak: { type: Number, default: 0 },
    languages: [{ name: String, percentage: Number, bytes: Number }],
    topTopics: [String]
  },
  lastSyncedAt: { type: Date },
  syncStatus: { type: String, enum: ['idle', 'syncing', 'error', 'never'], default: 'never' },
  syncError: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

userSchema.index({ username: 1 });
userSchema.index({ githubId: 1 });
userSchema.index({ 'proofScore.overall': -1 });

userSchema.virtual('portfolioUrl').get(function() {
  return `/u/${this.username}`;
});

const User = mongoose.model('User', userSchema);
module.exports = User;
