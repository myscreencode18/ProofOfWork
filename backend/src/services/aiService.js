const OpenAI = require('openai');
const logger = require('../utils/logger');

let openai;
const getClient = () => {
  if (!openai) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openai;
};

const generateProjectNarrative = async (repo, commits, languages, prs) => {
  try {
    const client = getClient();
    const commitMessages = commits.slice(0, 20).map(c => c.message).join('\n');
    const langList = languages.map(l => `${l.name} (${l.percentage}%)`).join(', ');
    const prTitles = prs.slice(0, 10).map(p => p.title).join('\n');

    const prompt = `Analyze this GitHub repository and generate a concise, professional project narrative for a developer portfolio.

Repository: ${repo.fullName}
Description: ${repo.description || 'No description'}
Primary Language: ${repo.language || 'Unknown'}
Languages Used: ${langList}
Stars: ${repo.stargazersCount}, Forks: ${repo.forksCount}
Developer's Commits (${repo.userCommitCount} total), recent messages:
${commitMessages}
${prTitles ? `Pull Request Titles:\n${prTitles}` : ''}

Generate a JSON response with these exact fields:
{
  "narrative": "2-3 sentence human-readable summary of what this project does and the developer's contribution. Be specific and technical but accessible. Start with an action verb.",
  "keyDecisions": ["decision 1", "decision 2", "decision 3"],
  "techStack": ["tech1", "tech2", "tech3"],
  "impact": "1 sentence about the real-world impact or value of this project",
  "complexity": <number 1-10 estimating technical complexity>
}

Respond ONLY with valid JSON, no markdown, no explanation.`;

    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 600
    });

    const content = response.choices[0].message.content.trim();
    const parsed = JSON.parse(content.replace(/```json|```/g, '').trim());
    return parsed;
  } catch (err) {
    logger.error('AI narrative generation failed:', err.message);
    return {
      narrative: `${repo.name} is a ${repo.language || 'software'} project with ${repo.userCommitCount} contributions.`,
      keyDecisions: [],
      techStack: repo.language ? [repo.language] : [],
      impact: 'Contributes to the open-source ecosystem.',
      complexity: 5
    };
  }
};

const generateProofScore = async (userData) => {
  try {
    const client = getClient();
    const prompt = `You are a technical recruiter scoring a developer's GitHub portfolio. Analyze the following data and return a proof score.

Developer Stats:
- Total Commits: ${userData.totalCommits}
- Total Repos: ${userData.totalRepos} (${userData.forkCount} are forks)
- Original Repos: ${userData.originalRepos}
- Current Streak: ${userData.currentStreak} days
- Longest Streak: ${userData.longestStreak} days
- Stars Received: ${userData.totalStars}
- Languages: ${userData.languages?.slice(0, 5).map(l => l.name).join(', ')}
- Has README files: ${userData.hasReadme ? 'Yes' : 'No'}
- Average commits per repo: ${userData.avgCommitsPerRepo}

Return a JSON object with these EXACT fields (all numbers 0-100):
{
  "overall": <weighted average>,
  "consistency": <score based on streak and commit frequency>,
  "complexity": <score based on languages, repo types, commit depth>,
  "collaboration": <score based on PRs, forks, stars received>,
  "originality": <score penalizing heavy forking, rewarding original work>,
  "summary": "2-sentence explanation of the score"
}

Respond ONLY with valid JSON.`;

    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 300
    });

    const content = response.choices[0].message.content.trim();
    return JSON.parse(content.replace(/```json|```/g, '').trim());
  } catch (err) {
    logger.error('AI proof score generation failed:', err.message);
    return calculateBasicScore(userData);
  }
};

const generateRecruiterInsights = async (user, repos) => {
  try {
    const client = getClient();
    const topRepos = repos
      .filter(r => !r.isFork && !r.hidden)
      .sort((a, b) => b.impactScore - a.impactScore)
      .slice(0, 5);

    const repoSummaries = topRepos.map(r =>
      `${r.name}: ${r.language || 'unknown'}, ${r.userCommitCount} commits, ${r.stargazersCount} stars`
    ).join('\n');

    const prompt = `You are an expert technical recruiter. Analyze this developer's portfolio and provide recruiter-friendly insights.

Developer: ${user.name || user.username}
Overall Proof Score: ${user.proofScore?.overall || 0}/100
Languages: ${user.stats?.languages?.slice(0,5).map(l=>l.name).join(', ')}
Top Projects:
${repoSummaries}

Return JSON with:
{
  "headline": "One powerful sentence describing this developer's specialty",
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "idealRole": "Best matching job role/title",
  "techLevel": "junior|mid|senior|staff",
  "standoutFact": "The single most impressive thing about this developer's work",
  "hiringSignals": ["signal 1", "signal 2"]
}

Respond ONLY with valid JSON.`;

    const response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5,
      max_tokens: 400
    });

    const content = response.choices[0].message.content.trim();
    return JSON.parse(content.replace(/```json|```/g, '').trim());
  } catch (err) {
    logger.error('AI recruiter insights failed:', err.message);
    return {
      headline: `${user.name || user.username} is an active developer`,
      strengths: ['Active contributor', 'Diverse projects'],
      idealRole: 'Software Engineer',
      techLevel: 'mid',
      standoutFact: 'Consistent GitHub activity',
      hiringSignals: ['Regular commits', 'Public portfolio']
    };
  }
};

const calculateBasicScore = (userData) => {
  const consistency = Math.min(100, (userData.currentStreak / 30) * 40 + (userData.longestStreak / 365) * 60);
  const complexity = Math.min(100, (userData.languages?.length || 1) * 10);
  const collaboration = Math.min(100, (userData.totalStars / 10) * 50 + 50);
  const originality = Math.min(100, (userData.originalRepos / Math.max(userData.totalRepos, 1)) * 100);
  const overall = Math.round((consistency + complexity + collaboration + originality) / 4);

  return {
    overall,
    consistency: Math.round(consistency),
    complexity: Math.round(complexity),
    collaboration: Math.round(collaboration),
    originality: Math.round(originality),
    summary: 'Score calculated from GitHub activity data.'
  };
};

module.exports = {
  generateProjectNarrative,
  generateProofScore,
  generateRecruiterInsights
};
