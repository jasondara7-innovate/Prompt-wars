# CareerCompass AI

**CareerCompass AI** is a full-stack Personal AI Career Operating System designed to guide students from **Class 10 stream selection** through **Intermediate/College** and into their **first job**.

## Key Features

1. **Authentication & Student Onboarding**: Secure account registration, login, logout (`scrypt` password hashing + HMAC-signed `HttpOnly` session cookies), and a 4-step student onboarding wizard.
2. **AI Career Discovery & Recommendations**: Interactive assessment analyzed server-side via Google Gemini (`@google/genai`, `gemini-4-hydrogen`) returning 5 matched careers, stream advice, qualifications, growth paths, and 3 alternatives—explicitly framed as exploratory guidance rather than fixed aptitude predictions.
3. **Personalized 3-Stage Career Roadmap**: Beginner, Intermediate, and Advanced milestones across education, skills, certifications, projects, internships, and career prep with persistent status tracking and AI adaptation.
4. **Learn & Upskill**: Interactive skill mastery tracker with Recharts visualization, verified free open-courseware links (CS50, freeCodeCamp, Khan Academy, Kaggle Learn), and AI-generated weekly coding challenges.
5. **AI Project Builder**: Beginner, Intermediate, and Advanced project recommendations with step-by-step implementation plans, GitHub portfolio checklists, status tracking, and repository links.
6. **Opportunity Discovery**: Hackathons, internships, scholarships, competitions, workshops, and events filterable by education stage, type, and keywords—transparently separating verified official portals from clearly labeled sample demo listings.
7. **Personal AI Career Agent**: Contextual Gemini career mentor that reads the student's live profile, roadmap completion, skills, active projects, and bookmarked opportunities to generate weekly action plans, identify skill gaps, and answer questions.
8. **Student Dashboard**: Career readiness overview, stage progress bars, active skills, projects, courses, opportunities, weekly action checklist, and achievements.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Lucide React
- **Backend**: Node.js, Express (`server.ts`), custom `scrypt` + HMAC session auth
- **AI**: Google Gemini API (`@google/genai` SDK on server side only)
- **Persistence**: Atomic JSON document store (`data/careercompass.json`, excluded from Git)

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables by copying `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Set `GEMINI_API_KEY` in `.env` (or in AI Studio **Settings > Secrets**).
3. Start the full-stack dev server on port `3000`:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   npm start
   ```

## Class 10 Demo Journey

Click **Try Class 10 Demo** on the landing page or **Sign In as Class 10 Demo Student** on the auth page (`arjun.class10@careercompass.demo`) to explore a complete Class 10 -> Software Engineering & AI student journey immediately.

## API Endpoints

- `GET /api/health` — Server and Gemini configuration check
- `POST /api/auth/signup` / `POST /api/auth/login` / `POST /api/auth/demo` / `POST /api/auth/logout` / `GET /api/auth/me`
- `GET /api/workspace` — Full authenticated student workspace snapshot
- `PUT /api/profile` — Update onboarding & student profile
- `POST /api/ai/discover` — Run Gemini Career Discovery analysis
- `POST /api/ai/select-career` — Set active career goal & generate 3-stage roadmap, skills, and courses
- `POST /api/ai/roadmap/regenerate` — Adapt remaining roadmap milestones with Gemini
- `PATCH /api/milestones/:id` — Update milestone status (`pending` | `in_progress` | `completed`)
- `POST /api/skills` / `PATCH /api/skills/:id` — Add and track skill mastery
- `PATCH /api/courses/:id` — Mark verified courses completed
- `POST /api/ai/projects/generate` / `PATCH /api/projects/:id` — Generate and track portfolio projects
- `POST /api/bookmarks` / `DELETE /api/bookmarks/:opportunityId` — Bookmark and track opportunities
- `POST /api/ai/weekly-plan` / `PATCH /api/weekly-plans/:planId/tasks/:taskId` — Generate and track weekly action plans
- `POST /api/ai/agent/chat` / `DELETE /api/ai/agent/history` — Personal AI Career Agent chat

## Optional Firebase Setup

During setup, if you choose to migrate local JSON persistence (`server/store.ts`) to Firebase Firestore and Firebase Authentication, configure your Firebase project credentials and Firestore security rules before deploying.
