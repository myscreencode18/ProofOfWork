const GitHubService = require('./githubService');
const { generateProjectNarrative, generateProofScore } = require('./aiService');
const User = require('../models/User');
const Repository = require('../models/Repository');
const Activity = require('../models/Activity');
const logger = require('../utils/logger');

const syncUserData = async (userId) => {
  const user = await User.findById(userId).select('+githubAccessToken');
  if (!user || !user.githubAccessToken) {
    throw new Error('User or GitHub access token not found');
  }

  await User.findByIdAndUpdate(userId, { syncStatus: 'syncing', syncError: null });
  logger.info(`Starting sync for user: ${user.username}`);

  try {
    const gh = new GitHubService(user.githubAccessToken);
    const ghUser = await gh.getUser();

    // Fetch all repos
    const allRepos = await gh.getAllRepos();
    logger.info(`Fetched ${allRepos.length} repos for ${user.username}`);

    let totalCommits = 0;
    let totalStars = 0;
    const allLanguages = {};

    const repoPromises = allRepos.map(async (ghRepo) => {
      try {
        // Get languages
        const [owner, repoName] = ghRepo.full_name.split('/');
        const languages = await gh.getRepoLanguages(owner, repoName);

        // Accumulate language stats
        languages.forEach(lang => {
          allLanguages[lang.name] = (allLanguages[lang.name] || 0) + lang.bytes;
        });

        // Get user commits for this repo (last 90 days)
        const since = new Date();
        since.setDate(since.getDate() - 90);
        const commits = await gh.getUserCommits(owner, repoName, ghUser.login, since.toISOString());

        // Get some commit details (limit to avoid rate limits)
        const commitDetails = [];
        for (const commit of commits.slice(0, 10)) {
          const detail = await gh.getCommitDetail(owner, repoName, commit.sha);
          if (detail) commitDetails.push(detail);
        }

        const userCommitCount = commits.length;
        totalCommits += userCommitCount;
        totalStars += ghRepo.stargazers_count || 0;

        const additions = commitDetails.reduce((sum, c) => sum + c.additions, 0);
        const deletions = commitDetails.reduce((sum, c) => sum + c.deletions, 0);

        // Compute complexity score
        const complexityScore = computeComplexityScore(ghRepo, languages, userCommitCount, additions);

        // Upsert repository
        const repoData = {
          userId,
          githubId: ghRepo.id,
          name: ghRepo.name,
          fullName: ghRepo.full_name,
          description: ghRepo.description,
          url: ghRepo.html_url,
          homepage: ghRepo.homepage,
          isPrivate: ghRepo.private,
          isFork: ghRepo.fork,
          isArchived: ghRepo.archived,
          stargazersCount: ghRepo.stargazers_count,
          forksCount: ghRepo.forks_count,
          watchersCount: ghRepo.watchers_count,
          openIssuesCount: ghRepo.open_issues_count,
          language: ghRepo.language,
          languages,
          topics: ghRepo.topics || [],
          defaultBranch: ghRepo.default_branch,
          createdAt: ghRepo.created_at,
          updatedAt: ghRepo.updated_at,
          pushedAt: ghRepo.pushed_at,
          userCommitCount,
          userAdditions: additions,
          userDeletions: deletions,
          recentCommits: commitDetails.slice(0, 5),
          complexityScore,
          contributionScore: Math.min(100, userCommitCount * 2),
          impactScore: Math.round((complexityScore + (ghRepo.stargazers_count * 2) + Math.min(50, userCommitCount)) / 3),
          lastSyncedAt: new Date()
        };

        await Repository.findOneAndUpdate(
          { userId, githubId: ghRepo.id },
          { $set: repoData },
          { upsert: true, new: true }
        );

        // Store activities
        if (commitDetails.length > 0) {
          const repo = await Repository.findOne({ userId, githubId: ghRepo.id });
          const activityDocs = commitDetails.map(commit => ({
            userId,
            repositoryId: repo?._id,
            repoName: ghRepo.name,
            repoFullName: ghRepo.full_name,
            type: 'commit',
            sha: commit.sha,
            message: commit.message,
            additions: commit.additions,
            deletions: commit.deletions,
            filesChanged: commit.filesChanged,
            url: commit.url,
            date: new Date(commit.date)
          }));

          for (const act of activityDocs) {
            await Activity.findOneAndUpdate(
              { userId, sha: act.sha },
              { $set: act },
              { upsert: true }
            );
          }
        }
      } catch (repoErr) {
        logger.warn(`Failed to sync repo ${ghRepo.full_name}:`, repoErr.message);
      }
    });

    await Promise.allSettled(repoPromises);

    // Calculate language breakdown
    const totalBytes = Object.values(allLanguages).reduce((a, b) => a + b, 0);
    const languages = Object.entries(allLanguages)
      .map(([name, bytes]) => ({ name, bytes, percentage: Math.round((bytes / totalBytes) * 100) }))
      .sort((a, b) => b.bytes - a.bytes)
      .slice(0, 10);

    // Calculate proof score
    const originalRepos = allRepos.filter(r => !r.fork).length;
    const scoreData = await generateProofScore({
      totalCommits,
      totalRepos: allRepos.length,
      forkCount: allRepos.length - originalRepos,
      originalRepos,
      currentStreak: user.stats?.currentStreak || 0,
      longestStreak: user.stats?.longestStreak || 0,
      totalStars,
      languages,
      hasReadme: true,
      avgCommitsPerRepo: Math.round(totalCommits / Math.max(allRepos.length, 1))
    });

    // Update user
    await User.findByIdAndUpdate(userId, {
      syncStatus: 'idle',
      lastSyncedAt: new Date(),
      'stats.totalCommits': totalCommits,
      'stats.totalRepos': allRepos.length,
      'stats.totalStars': totalStars,
      'stats.languages': languages,
      'proofScore.overall': scoreData.overall || 0,
      'proofScore.consistency': scoreData.consistency || 0,
      'proofScore.complexity': scoreData.complexity || 0,
      'proofScore.collaboration': scoreData.collaboration || 0,
      'proofScore.originality': scoreData.originality || 0,
      'proofScore.lastCalculated': new Date()
    });

    logger.info(`Sync completed for ${user.username}`);
    return { success: true, reposCount: allRepos.length, commitsCount: totalCommits };

  } catch (err) {
    logger.error(`Sync failed for ${user.username}:`, err.message);
    await User.findByIdAndUpdate(userId, { syncStatus: 'error', syncError: err.message });
    throw err;
  }
};

const computeComplexityScore = (repo, languages, commitCount, additions) => {
  let score = 0;
  score += Math.min(25, languages.length * 5); // language variety
  score += Math.min(25, Math.log(commitCount + 1) * 5); // commit depth
  score += Math.min(25, Math.log(additions + 1) * 2); // code volume
  score += repo.topics?.length > 0 ? 10 : 0; // has topics = organized
  score += !repo.fork ? 15 : 0; // original work bonus
  return Math.round(Math.min(100, score));
};

module.exports = { syncUserData };
