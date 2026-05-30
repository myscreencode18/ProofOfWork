# ProofWork 🔥

> **AI-Powered Proof of Work Portfolio Platform**
>
> Not "I built X." — Here's the exact commits, decisions, and impact behind X.

---

## 📋 Overview

ProofWork turns real GitHub activity into a living, verified developer portfolio — powered by AI narratives, contribution timelines, and a proprietary Proof Score algorithm. Built for developers who ship.

### Why ProofWork?
- **Resumes lie** — ProofWork proves
- **GitHub is too raw** — ProofWork translates it
- **Portfolios are static** — ProofWork is living
- **Recruiters can't filter** — ProofWork scores

---

## 🏗 Tech Stack

| Layer       | Technology                                      |
|-------------|--------------------------------------------------|
| Frontend    | React 18 + Vite + Tailwind CSS                  |
| Backend     | Node.js + Express                               |
| Database    | MongoDB + Mongoose                              |
| Auth        | GitHub OAuth 2.0 + JWT                          |
| AI Layer    | OpenAI GPT-4o-mini                              |
| Caching     | Redis (ioredis)                                 |
| Job Queue   | BullMQ (background sync)                        |
| API         | GitHub REST API v3                              |

---

## 📁 Project Structure

```
proofwork/
├── backend/
│   ├── src/
│   │   ├── controllers/        # (reserved for future extraction)
│   │   ├── jobs/
│   │   │   └── worker.js       # BullMQ background worker
│   │   ├── middleware/
│   │   │   ├── auth.js         # JWT middleware
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   ├── User.js
│   │   │   ├── Repository.js
│   │   │   └── Activity.js
│   │   ├── routes/
│   │   │   ├── auth.js         # GitHub OAuth + JWT
│   │   │   ├── github.js       # Sync + repo management
│   │   │   ├── portfolio.js    # Public portfolio API
│   │   │   ├── analytics.js    # Heatmap + language stats
│   │   │   ├── recruiter.js    # AI recruiter insights
│   │   │   └── users.js        # User profile
│   │   ├── services/
│   │   │   ├── githubService.js  # GitHub API wrapper
│   │   │   ├── aiService.js      # OpenAI integration
│   │   │   └── syncService.js    # Orchestration
│   │   ├── utils/
│   │   │   ├── logger.js         # Winston logger
│   │   │   └── cache.js          # Redis helpers
│   │   └── server.js
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/
│   │   │   │   └── AppLayout.jsx     # Sidebar + nav
│   │   │   ├── ui/
│   │   │   │   └── ProofScore.jsx    # Score ring + breakdown
│   │   │   └── portfolio/
│   │   │       └── RepositoryCard.jsx
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── AuthCallbackPage.jsx
│   │   │   ├── DashboardPage.jsx
│   │   │   ├── RepositoriesPage.jsx
│   │   │   ├── TimelinePage.jsx
│   │   │   ├── AnalyticsPage.jsx
│   │   │   ├── SettingsPage.jsx
│   │   │   ├── PublicPortfolioPage.jsx
│   │   │   ├── RecruiterViewPage.jsx
│   │   │   └── NotFoundPage.jsx
│   │   ├── services/
│   │   │   └── api.js              # Axios API client
│   │   ├── store/
│   │   │   └── authStore.js        # Zustand auth state
│   │   ├── styles/
│   │   │   └── globals.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── package.json
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- MongoDB (local or Atlas)
- Redis (local or Upstash)
- GitHub OAuth App
- OpenAI API key

---

### 1. GitHub OAuth App Setup

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click **New OAuth App**
3. Fill in:
   - **Application name**: ProofWork (Local)
   - **Homepage URL**: `http://localhost:3000`
   - **Authorization callback URL**: `http://localhost:5000/api/auth/github/callback`
4. Copy **Client ID** and **Client Secret**

---

### 2. Backend Setup

```bash
cd backend
npm install

# Copy and configure environment
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/proofwork
JWT_SECRET=your_super_secret_key_min_32_chars
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret
GITHUB_REDIRECT_URI=http://localhost:5000/api/auth/github/callback
OPENAI_API_KEY=your_openai_api_key
REDIS_URL=redis://localhost:6379
FRONTEND_URL=http://localhost:3000
```

```bash
# Start development server
npm run dev

# Optional: start background job worker (separate terminal)
npm run worker
```

---

### 3. Frontend Setup

```bash
cd frontend
npm install

cp .env.example .env
# VITE_API_URL=http://localhost:5000/api (default)

npm run dev
```

App runs at **http://localhost:3000**

---

## 🔑 Core Features

### Proof Score Algorithm
Scores developers 0-100 across 4 dimensions:

| Dimension | Description |
|-----------|-------------|
| **Consistency** | Commit streaks, regularity, daily activity |
| **Complexity** | Language diversity, code volume, project depth |
| **Collaboration** | Stars received, forks, PRs, community engagement |
| **Originality** | Original repos vs forks ratio |

### AI Narratives
Each repository gets an AI-generated summary:
- What the project does (2-3 sentences)
- Key technical decisions made
- Tech stack identified from code
- Real-world impact statement

### Recruiter View (`/u/:username/recruiter`)
- AI-generated developer headline
- Inferred seniority level
- Top 3 strongest projects
- Key strengths and hiring signals
- Clean, shareable URL

### Work Timeline
- Chronological view of all commits
- Grouped by date
- Shows additions/deletions per commit
- Links back to GitHub

---

## 🔒 Security

- GitHub tokens stored encrypted in DB (select: false)
- JWT expiry: 7 days
- Rate limiting: 100 req/15min
- Helmet.js for HTTP headers
- CORS restricted to frontend origin
- Public portfolio respects `isPublic` flag

---

## 📡 API Reference

### Auth
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/auth/github` | Redirect to GitHub OAuth |
| GET | `/api/auth/github/callback` | OAuth callback |
| GET | `/api/auth/me` | Get current user |

### GitHub
| Method | Route | Description |
|--------|-------|-------------|
| POST | `/api/github/sync` | Trigger full sync |
| GET | `/api/github/sync/status` | Get sync status |
| GET | `/api/github/repos` | List user repos |
| PATCH | `/api/github/repos/:id` | Update repo settings |
| POST | `/api/github/repos/:id/generate-narrative` | AI narrative |

### Portfolio (Public)
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/portfolio/:username` | Public profile |
| GET | `/api/portfolio/:username/repos` | Public repos |
| GET | `/api/portfolio/:username/timeline` | Activity timeline |
| GET | `/api/portfolio/:username/stats` | Stats summary |

### Recruiter
| Method | Route | Description |
|--------|-------|-------------|
| GET | `/api/recruiter/:username/insights` | AI recruiter view |
| GET | `/api/recruiter/leaderboard` | Top developers |

---

## 🗺 Roadmap

- [ ] Chrome extension: "View developer proof on GitHub"
- [ ] Webhooks for real-time commit updates
- [ ] Team analytics for startups
- [ ] PDF export of portfolio
- [ ] LinkedIn integration
- [ ] Custom domain support

---

## 📄 License

MIT
