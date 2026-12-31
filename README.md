# Innovation & Collaboration Hub

## Project Overview
The **Innovation & Collaboration Hub** is a multi-service web platform designed to facilitate student collaboration, project ideation, team matching, and academic growth. The application integrates modern frontend experiences, a reliable backend infrastructure, and advanced AI utilities to evaluate ideas, parse student skills, suggest teammates, and provide real-time chatbot mentorship.

> 📚 **Official Project Wiki**: Check out our comprehensive documentation in the [docs/](./docs/README.md) directory for [Setup Guide](./docs/SETUP_GUIDE.md), [Architecture](./docs/ARCHITECTURE.md), [Security](./docs/SECURITY.md), and [Git Guidelines](./docs/GIT_WORKFLOW.md).

---

## Team Structure & Ownership
The project is built and maintained by 4 specialized teams:
*   **IT Team**: Responsible for the user experience, application layout, pages routing, and core data handlers.
*   **Cybersecurity Team**: Responsible for user safety, identity verification, rate-limiting policies, secure media uploads, and data sanitization.
*   **AI Team**: Responsible for the mathematical matchmaking ranking model, LLM prompting/integration (via Gemini), and skill vector embeddings.
*   **Networking Team**: Responsible for multi-container Docker Orchestration, infrastructure reliability, CI/CD automated validations, and real-time networking channels.

### Ownership Map
| Service / Path | Responsible Team |
| :--- | :--- |
| `/frontend` | **IT Team** |
| `/backend/routes` | **IT Team** |
| `/backend/middleware` | **Cybersecurity Team** |
| `/backend/services/authService.ts` | **Cybersecurity Team** |
| `/backend/services/uploadService.ts` | **Cybersecurity Team** |
| `/backend/socket` | **IT + Networking Team (shared)** |
| `/ai-service` | **AI Team** |
| `/docker-compose.yml` | **Networking Team** |
| `/.github/workflows` | **Networking Team** |

---

## Live Deployment
*   **Frontend (Vercel)**: [https://co-inohub.vercel.app](https://co-inohub.vercel.app)
*   **Backend + AI Service (Render)**: Combined Docker container running Express (`PORT`) and FastAPI (`127.0.0.1:8000`)

---

## Folder Structure
```text
innovation-hub/
├── README.md
├── .gitignore
├── Dockerfile                 # Combined Backend + AI Service image for Render
├── start-combined.sh          # Starts FastAPI + Express together in production
├── start-dev.ps1              # Starts Backend + Frontend dev servers together on Windows
├── docker-compose.yml         # Local multi-container orchestration
├── frontend/                  # Next.js 16 Frontend Application
├── backend/                   # Node.js + Express + Prisma Backend
├── ai-service/                # Python FastAPI AI Microservice
├── badges/                    # Contributor PR badge SVGs
├── docs/                      # Project documentation
└── .github/                   # CI/CD Workflows
```

---

## Getting Started

### Prerequisites
*   Node.js (v20+)
*   npm (v9+)
*   Python (3.10+)
*   Docker & Docker Compose (for containerized setup)

### Quick Start (Windows — Backend + Frontend Together)
```powershell
.\start-dev.ps1
```

### Setup Steps per Service

#### 1. Running with Docker Compose (Recommended for Networking)
From the project root:
```bash
docker-compose up --build
```

#### 2. Local Frontend Setup (IT Team)
```bash
cd frontend
npm install
npm run dev
```

#### 3. Local Backend Setup (IT + Cybersecurity)
```bash
cd backend
npm install
npx prisma db seed
npm run dev
```

#### 4. Local AI Service Setup (AI Team)
```bash
cd ai-service
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

---

## Environment Variables

### Frontend (`/frontend/.env.example`)
| Name | Default Value | Description |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:5000/api` | Target URL for Backend REST API |
| `NEXT_PUBLIC_SOCKET_URL` | `http://localhost:5000` | Target URL for real-time WebSocket connection |

### Backend (`/backend/.env.example`)
| Name | Default / Example | Description |
| :--- | :--- | :--- |
| `NODE_ENV` | `development` / `production` | Runtime environment |
| `PORT` | `5000` | Express server port |
| `TRUST_PROXY` | `true` | Enable when deployed behind a reverse proxy (Render/Nginx) |
| `DATABASE_URL` | `postgresql://...` | PostgreSQL connection string (pooled in Supabase/Neon) |
| `DIRECT_URL` | `postgresql://...` | Direct PostgreSQL URL required by Prisma |
| `JWT_SECRET` | *(strong random secret)* | Secret for signing access JWTs (required in production) |
| `JWT_REFRESH_SECRET` | *(strong random secret)* | Secret for signing refresh JWTs (required in production) |
| `CORS_ORIGIN` | `http://localhost:3000` | Allowed frontend origin for CORS and Socket.IO |
| `FRONTEND_URL` | `http://localhost:3000` | Frontend URL for OAuth and email verification redirects |
| `REDIS_URL` | `redis://localhost:6379` | Optional Redis URL (fail-open if omitted) |
| `CLOUDINARY_CLOUD_NAME` | `your_cloud_name` | Cloudinary account name |
| `CLOUDINARY_API_KEY` | `your_api_key` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | `your_api_secret` | Cloudinary API secret |
| `SMTP_HOST` | `smtp.mailtrap.io` | SMTP server host for verification emails |
| `AI_SERVICE_URL` | `http://localhost:8000` | AI FastAPI endpoint (`http://127.0.0.1:8000` in combined container) |
| `GOOGLE_CLIENT_ID` / `SECRET` / `REDIRECT_URI` | `.../api/auth/google/callback` | Google OAuth 2.0 configuration |
| `GITHUB_CLIENT_ID` / `SECRET` / `REDIRECT_URI` | `.../api/auth/github/callback` | GitHub OAuth configuration |

### AI Service (`/ai-service/.env.example`)
| Name | Default / Example | Description |
| :--- | :--- | :--- |
| `AI_PROVIDER` | `mock` | Provider mode: `mock`, `ollama`, or `gemini` |
| `GEMINI_API_KEY` | *(optional)* | Required only when `AI_PROVIDER=gemini` |
| `DATABASE_URL` | `postgresql://...` | PostgreSQL connection string |
| `BACKEND_URL` | `http://localhost:5000` | Callback URL referencing the Express backend |
| `AI_SERVICE_API_KEY` | *(strong random key)* | Internal API key for service-to-service auth |
| `ALLOWED_ORIGINS` | `http://localhost:3000,http://localhost:5000` | Allowed CORS origins |

---

## Branch Naming Convention
To ensure consistent version control across teams, use the following patterns:
*   `feature/[team]-[feature-name]`
*   `fix/[team]-[bug-name]`

*   **Example Features**:
    *   `feature/ai-team-matching-algorithm`
    *   `feature/it-user-profile-layout`
    *   `feature/cyber-jwt-verification`
    *   `feature/net-docker-setup`
*   **Example Fixes**:
    *   `fix/cyber-rate-limiter-bypass`
    *   `fix/it-navbar-responsive-crash`

---

## Commit Message Format
Commit messages must identify the contributing team, type of modification, and a clear summary description:
```text
[TEAM] type: short description
```
*   **Allowed Teams**: `[IT]`, `[CYBER]`, `[AI]`, `[NET]`
*   **Allowed Types**: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

*   **Example Commits**:
    *   `[AI] feat: add cosine similarity matching`
    *   `[CYBER] fix: enforce stronger password entropy validation`
    *   `[IT] docs: update component documentation headers`
    *   `[NET] chore: include redis image inside compose configuration`

---

## How to Raise a Pull Request
1. Branch out from `main` using the Branch Naming Convention.
2. Complete your development keeping to your assigned service boundaries.
3. Run local linters, compilation tests, and verify code quality.
4. Push your branch to GitHub and create a Pull Request.
5. Write a clear PR title and description summarizing your changes.
6. Request reviews from relevant team leads.
7. Merge only after all pipeline checks pass and approvals are granted.

---

## Tech Stack Summary Table
| Service | Technologies | Owner |
| :--- | :--- | :--- |
| **Frontend** | Next.js 16, React 18, TypeScript, Tailwind CSS, Framer Motion, Zustand | IT Team |
| **Backend** | Node.js 20, Express, TypeScript, Prisma (PostgreSQL), Redis (optional), Socket.IO | IT + Cybersecurity |
| **AI Microservice** | FastAPI, Python 3.10+, SQLAlchemy, NumPy, Optional Gemini / Ollama | AI Team |
| **Infrastructure** | Docker, Render (Combined Backend + AI), Vercel (Frontend), GitHub Actions CI/CD | Networking Team |

---

## 🏆 Top Contributors
Thank you to all our amazing contributors! Here is the live status of their PR contributions and titles.

<!-- CONTRIBUTORS-START -->
| Contributor | GitHub | PRs | Current Title |
| :--- | :--- | :---: | :--- |
| <img src="https://github.com/Chathuka-Pehesara.png?size=40" width="40" height="40" style="border-radius:50%;" /> | [Chathuka-Pehesara](https://github.com/Chathuka-Pehesara) | **19** | ![Advanced Developer](badges/Chathuka-Pehesara.svg) |
| <img src="https://github.com/adipa-coding.png?size=40" width="40" height="40" style="border-radius:50%;" /> | [adipa-coding](https://github.com/adipa-coding) | **17** | ![Advanced Developer](badges/adipa-coding.svg) |
| <img src="https://github.com/ArchanaPanchali.png?size=40" width="40" height="40" style="border-radius:50%;" /> | [ArchanaPanchali](https://github.com/ArchanaPanchali) | **15** | ![Advanced Developer](badges/ArchanaPanchali.svg) |
| <img src="https://github.com/devbykushan.png?size=40" width="40" height="40" style="border-radius:50%;" /> | [devbykushan](https://github.com/devbykushan) | **4** | ![Contributor](badges/devbykushan.svg) |
| <img src="https://github.com/it24103570.png?size=40" width="40" height="40" style="border-radius:50%;" /> | [it24103570](https://github.com/it24103570) | **4** | ![Contributor](badges/it24103570.svg) |
| <img src="https://github.com/Vikumd34.png?size=40" width="40" height="40" style="border-radius:50%;" /> | [Vikumd34](https://github.com/Vikumd34) | **4** | ![Contributor](badges/Vikumd34.svg) |
| <img src="https://github.com/Dinyyyd.png?size=40" width="40" height="40" style="border-radius:50%;" /> | [Dinyyyd](https://github.com/Dinyyyd) | **1** | ![Contributor](badges/Dinyyyd.svg) |
| <img src="https://github.com/RVHerath.png?size=40" width="40" height="40" style="border-radius:50%;" /> | [RVHerath](https://github.com/RVHerath) | **1** | ![Contributor](badges/RVHerath.svg) |
| <img src="https://github.com/VinujiBandaranayaka.png?size=40" width="40" height="40" style="border-radius:50%;" /> | [VinujiBandaranayaka](https://github.com/VinujiBandaranayaka) | **1** | ![Contributor](badges/VinujiBandaranayaka.svg) |
| <img src="https://github.com/Sewwandi23.png?size=40" width="40" height="40" style="border-radius:50%;" /> | [Sewwandi23](https://github.com/Sewwandi23) | **1** | ![Contributor](badges/Sewwandi23.svg) |
| <img src="https://github.com/IT24104241.png?size=40" width="40" height="40" style="border-radius:50%;" /> | [IT24104241](https://github.com/IT24104241) | **0** | ![Contributor](badges/IT24104241.svg) |
<!-- CONTRIBUTORS-END -->

---

## Contact / Team Leads
*   **IT Team Lead**: Sewwandi
*   **Cybersecurity Team Lead**: Vikum (`vikumdulaksha@gmail.com`)
*   **AI Team Lead**: Chathuka (`Chathuka02Pehesara@gmail.com`)
*   **Networking Team Lead**: Dumindu
