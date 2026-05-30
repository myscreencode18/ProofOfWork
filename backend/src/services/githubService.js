const axios = require('axios');
const logger = require('../utils/logger');

class GitHubService {
  constructor(accessToken) {
    this.client = axios.create({
      baseURL: 'https://api.github.com',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/vnd.github.v3+json',
        'X-GitHub-Api-Version': '2022-11-28'
      }
    });
  }

  async getUser() {
    const { data } = await this.client.get('/user');
    return data;
  }

  async getRepos(page = 1, perPage = 100) {
    const { data } = await this.client.get('/user/repos', {
      params: { sort: 'updated', direction: 'desc', per_page: perPage, page, type: 'all' }
    });
    return data;
  }

  async getAllRepos() {
    let allRepos = [];
    let page = 1;
    while (true) {
      const repos = await this.getRepos(page, 100);
      if (repos.length === 0) break;
      allRepos = [...allRepos, ...repos];
      if (repos.length < 100) break;
      page++;
    }
    return allRepos;
  }

  async getRepoLanguages(owner, repo) {
    try {
      const { data } = await this.client.get(`/repos/${owner}/${repo}/languages`);
      const total = Object.values(data).reduce((a, b) => a + b, 0);
      return Object.entries(data).map(([name, bytes]) => ({
        name,
        bytes,
        percentage: total > 0 ? Math.round((bytes / total) * 100) : 0
      }));
    } catch {
      return [];
    }
  }

  async getUserCommits(owner, repo, username, since = null) {
    try {
      const params = { author: username, per_page: 100 };
      if (since) params.since = since;
      const { data } = await this.client.get(`/repos/${owner}/${repo}/commits`, { params });
      return data;
    } catch {
      return [];
    }
  }

  async getCommitDetail(owner, repo, sha) {
    try {
      const { data } = await this.client.get(`/repos/${owner}/${repo}/commits/${sha}`);
      return {
        sha: data.sha,
        message: data.commit.message,
        date: data.commit.author.date,
        additions: data.stats?.additions || 0,
        deletions: data.stats?.deletions || 0,
        filesChanged: data.files?.length || 0,
        url: data.html_url
      };
    } catch {
      return null;
    }
  }

  async getPullRequests(owner, repo, username) {
    try {
      const { data } = await this.client.get(`/repos/${owner}/${repo}/pulls`, {
        params: { state: 'all', per_page: 100 }
      });
      return data.filter(pr => pr.user?.login === username);
    } catch {
      return [];
    }
  }

  async getIssues(owner, repo, username) {
    try {
      const { data } = await this.client.get(`/repos/${owner}/${repo}/issues`, {
        params: { state: 'all', creator: username, per_page: 100 }
      });
      return data.filter(issue => !issue.pull_request);
    } catch {
      return [];
    }
  }

  async getContributorStats(owner, repo, username) {
    try {
      // Retry up to 3 times (GitHub may return 202 while computing)
      for (let i = 0; i < 3; i++) {
        const { data, status } = await this.client.get(`/repos/${owner}/${repo}/stats/contributors`);
        if (status === 200 && Array.isArray(data)) {
          const contributor = data.find(c => c.author?.login === username);
          return contributor || null;
        }
        await new Promise(r => setTimeout(r, 2000));
      }
      return null;
    } catch {
      return null;
    }
  }

  async getUserEvents(username, page = 1) {
    try {
      const { data } = await this.client.get(`/users/${username}/events`, {
        params: { per_page: 100, page }
      });
      return data;
    } catch {
      return [];
    }
  }

  async getContributionCalendar(username) {
    // GitHub doesn't expose this via REST, we use events as proxy
    const events = await this.getUserEvents(username);
    return events;
  }

  async rateLimit() {
    const { data } = await this.client.get('/rate_limit');
    return data;
  }
}

module.exports = GitHubService;
