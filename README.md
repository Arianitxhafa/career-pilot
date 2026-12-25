<div align="center">

# 🧭 CareerPilot

### Your job search, cleared for takeoff.

Track every application from first save to offer on one board, score your CV against every job, and know exactly what to do next. Built for students entering the job market.

[![Live demo](https://img.shields.io/badge/Live_demo-career--pilot--weld--six.vercel.app-2563EB?style=for-the-badge&logo=vercel&logoColor=white)](https://career-pilot-weld-six.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js_16-000000?style=flat-square&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-149ECA?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=flat-square&logo=supabase&logoColor=white)
![Claude API](https://img.shields.io/badge/Claude_API-D97757?style=flat-square&logo=anthropic&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8?style=flat-square&logo=pwa&logoColor=white)
![Tests](https://img.shields.io/badge/unit_tests-42_passing-2EA043?style=flat-square)

[Overview](#overview) · [Screenshots](#screenshots) · [Features](#features) · [Architecture](#architecture) · [Getting started](#getting-started) · [Security](#security)

</div>

---

<a id="overview"></a>

## 📌 Overview

Students applying for their first jobs usually track them in a spreadsheet, forget to follow up and never learn why they aren't getting interviews. **CareerPilot** turns that into a guided pipeline: a Kanban board, a calendar for interviews and follow-ups, insights on what's working, and a **co-pilot that scores your CV against each job** and tells you which skills to learn next.

The core features are **free with no API key**. A keyword matcher runs locally; adding an Anthropic API key unlocks a deeper AI analysis and tailored cover letters.

> [!TIP]
> **Try it without signing up:** open [career-pilot-weld-six.vercel.app](https://career-pilot-weld-six.vercel.app) and click **Try the live demo**. You get a private board with 11 applications, a CV and match scores. Demo accounts are deleted after 24 hours.

<a id="screenshots"></a>

## 🖼 Screenshots

<p align="center">
  <img src="docs/board.webp" alt="CareerPilot board: stats for tracked, sent, response rate, interviews and offers, a This week list and the Kanban columns" width="100%">
</p>

| Job match: CV scored against every job | Insights: funnel, goal and weekly chart |
| :---: | :---: |
| <img src="docs/match.webp" alt="Job match page with scores per job, missing skills and a Learn next list"> | <img src="docs/insights.webp" alt="Insights page with weekly goal ring, time to hear back, interview rate, funnel and applications per week"> |

<p align="center">
  <img src="docs/landing.webp" alt="Landing page with the headline Your job search, cleared for takeoff and a split-flap departures board" width="100%">
</p>

<a id="features"></a>

## ✨ Features

### Track

| Feature | Details |
| --- | --- |
| **Kanban pipeline** | Saved → Applied → Interview → Offer → Rejected. Drag and drop on desktop, a *Move to* menu on mobile, optimistic updates |
| **Application details** | Company, role, location, salary range, job link, notes and instant search across company, role and city |
| **Import from a link** | Paste a job ad and the company, role, location, salary and full post are filled in. Reads schema.org `JobPosting` (JSON-LD), the public Greenhouse API and KosovaJob pages, with Open Graph tags as a fallback |
| **People and history** | Recruiters and interviewers per application, plus a timeline of every stage change written by a Postgres trigger |
| **CSV export** | Every application with its stage, dates and latest match score, in English or Albanian |

### Plan

| Feature | Details |
| --- | --- |
| **Interviews and follow-ups** | Time, duration, meeting link or address, deadlines; one-click *follow up in a week*; overdue follow-ups turn red on the card |
| **Calendar** | Month view, *Needs attention* and *Upcoming* lists, and a **This week** strip on the board |
| **.ics export** | Add one event or all upcoming ones to Google Calendar, Apple Calendar or Outlook, with a reminder an hour before |
| **Weekly goal** | Choose how many applications to send a week, with a progress ring and a streak |

### Improve

| Feature | Details |
| --- | --- |
| **CV from PDF** | Upload your CV; the text is extracted and cleaned (broken hyphenation, wrapped lines, icon-font glyphs) and detected skills appear as chips |
| **Co-pilot** | Paste a job post and get a 0–100 match score, the skills you already show, missing keywords and concrete CV edits |
| **Job match** | Your CV scored against every job you're still pursuing, best match first, with the missing skills per job |
| **Learn next** | The skills that would add the most points across all your jobs, found by re-scoring each job with the skill added |
| **Cover letters** | Formal, friendly, short-email or intern templates in English or Albanian, filled with the company, role, matching skills and your most relevant project. Free, no API key |
| **AI mode (optional)** | With `ANTHROPIC_API_KEY` set, Claude adds a deeper analysis and a tailored cover letter |
| **Insights** | Stage funnel with conversion rates, applications per week against your goal, median time to hear back, interview rate, and the skills jobs ask for that your CV misses |

### Experience

| Feature | Details |
| --- | --- |
| **"Flight deck" design** | A split-flap departures board, applications as boarding passes, a flight route from Saved to Offer drawn on scroll, count-up readouts |
| **Albanian and English** | Every screen, error, date and the co-pilot's advice. Stored in a cookie so the server renders the right language with no flash |
| **Light / dark / system theme** | Applied instantly and rendered by the server on the next visit |
| **Installable app (PWA)** | Manifest, maskable icons, iPhone home-screen icon, an *Install app* button and an offline page. The service worker never caches private data |
| **Accessibility** | Charts come with screen-reader tables; full `prefers-reduced-motion` support |

<a id="architecture"></a>

## 🏗 Architecture

```mermaid
flowchart LR
    U["Browser / PWA"] --> PX["proxy.ts<br/>session refresh · route guard"]
    PX --> RSC["Server Components<br/>board · calendar · insights · match"]
    PX --> SA["Server Actions<br/>applications · plan · import · co-pilot"]
    RSC --> SB["Supabase client<br/>@supabase/ssr"]
    SA --> SB
    SB --> PG[("Supabase Postgres<br/>Row Level Security")]
    SA --> M["matcher.ts<br/>free keyword scoring"]
    SA -->|"optional key"| AI["Claude API<br/>structured output"]
    SA --> SF["safe-fetch.ts<br/>SSRF-guarded job import"]
    CRON["Vercel Cron · daily"] --> H["/api/health"] --> PG
```

### How the co-pilot scores a job

```mermaid
flowchart TD
    CV["CV text"] --> D1["Detect skills<br/>70+ technologies by alias"]
    JOB["Job post"] --> D2["Detect required and<br/>nice-to-have skills"]
    D1 --> S["Score 0–100<br/>nice-to-haves weigh half"]
    D2 --> S
    S --> OUT["Matching skills · missing keywords · CV edits"]
    S --> LN["Learn next:<br/>re-score every job with each missing skill"]
    KEY{"ANTHROPIC_API_KEY<br/>set?"} -->|yes| CL["Claude: deeper analysis<br/>+ tailored cover letter"]
```

### Data model

```mermaid
erDiagram
    PROFILES ||--o{ APPLICATIONS : owns
    APPLICATIONS ||--o{ APPLICATION_HISTORY : "stage changes"
    APPLICATIONS ||--o{ EVENTS : "interviews, follow-ups"
    APPLICATIONS ||--o{ CONTACTS : "recruiters"
    APPLICATIONS ||--o{ AI_ANALYSES : "co-pilot results"
```

Six tables, **20 RLS policies** and three triggers, all in [`supabase/schema.sql`](supabase/schema.sql):

- `applications_before_write` keeps `updated_at` fresh and stamps `applied_at` the first time an application leaves *Saved*.
- `applications_track_status` writes every stage change to `application_history`.
- `private.purge_old_demo_users` deletes demo accounts (and, by cascade, their data) after 24 hours.

### Key engineering decisions

| Decision | Why |
| --- | --- |
| **Free by default** | The matcher, templates and insights need no paid API, so anyone can use the app. AI is an upgrade, not a requirement |
| **Rules in the database** | RLS, length checks and triggers live in Postgres, so even a bug in the app can't read another user's rows |
| **Structured AI output** | Claude is called with a Zod schema as a structured output, so every response is valid, typed JSON |
| **Pure, tested maths** | Insights, matcher, CSV, calendar and import logic are pure functions with unit tests. The funnel counts every stage an application ever reached, so a rejection after an interview still counts as an interview |
| **Keep-alive cron** | A daily Vercel Cron job calls `/api/health`, which touches the database, so the free Supabase project is never paused for inactivity |

<a id="getting-started"></a>

## 🚀 Getting started

**Requirements:** Node.js 20+ and a free [Supabase](https://supabase.com) project.

```bash
git clone https://github.com/Arianitxhafa/career-pilot.git
cd career-pilot
npm install
cp .env.local.example .env.local   # add your Supabase URL and publishable key
npm run dev                        # http://localhost:3000
```

1. In the Supabase SQL editor, run [`supabase/schema.sql`](supabase/schema.sql).
2. In **Authentication → Sign In / Providers → Email**, keep email enabled. Turning **Confirm email** off makes local testing faster.
3. To enable the live demo, also enable **Anonymous sign-ins**.

### Environment variables

| Variable | Purpose | Required |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL | yes |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key | yes |
| `ANTHROPIC_API_KEY` | Turns on AI mode for the co-pilot (server only) | no |
| `AI_DAILY_LIMIT` | AI analyses per user per 24 hours | no (default `5`) |

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` · `npm start` | Production build and server |
| `npm run lint` | ESLint |
| `npm test` | Unit tests with Node's built-in test runner |

### Tests

42 unit tests cover the matcher, CV clean-up, job import parsing, the SSRF guard, CSV escaping, calendar events and `.ics` output, insights maths and the language config:

```text
ℹ tests 42
ℹ pass 42
ℹ fail 0
```

## 📁 Project structure

```text
career-pilot/
├── public/
│   ├── sw.js                    # Service worker (offline page only)
│   └── offline.html
├── supabase/schema.sql          # Tables, RLS policies, triggers
├── vercel.json                  # Daily keep-alive cron
└── src/
    ├── app/
    │   ├── (auth)/              # Log in, sign up
    │   ├── api/health/          # Keep-alive health check
    │   ├── dashboard/
    │   │   ├── page.tsx         # Board
    │   │   ├── calendar/  cv/  insights/  match/
    │   │   ├── export/csv/      # CSV download
    │   │   ├── events/          # .ics downloads
    │   │   └── *-actions.ts     # Server Actions
    │   ├── manifest.ts          # PWA manifest
    │   └── page.tsx             # Landing page
    ├── components/
    │   ├── Board.tsx  ApplicationDialog.tsx  CopilotPanel.tsx  CvForm.tsx …
    │   ├── flight/              # DeparturesBoard, SplitFlap, FlightRoute
    │   ├── insights/            # WeeklyChart, GoalForm
    │   └── plan/                # ThisWeek, PlanPanel, PeoplePanel, HistoryPanel
    ├── i18n/                    # English / Albanian
    ├── lib/                     # matcher, copilot, cvtools, insights, events,
    │                            # jobimport, safe-fetch, csv (+ *.test.ts)
    └── proxy.ts                 # Session refresh and route protection
```

<a id="security"></a>

## 🔐 Security

| Area | How it's handled |
| --- | --- |
| **Data isolation** | Postgres Row Level Security on every table: users can only read and change their own rows |
| **Auth** | Supabase Auth with server-side session checks in `proxy.ts` and in every Server Action |
| **Input validation** | Every Server Action validates its input; the database adds length checks |
| **Job import (SSRF)** | Server-side fetch allows only http(s) on standard ports; every host and redirect must resolve to a public address; timeout, size cap and per-user rate limit |
| **AI usage** | The CV and job post are treated as untrusted data in the prompt; each user has a daily limit; results are stored behind RLS |
| **CSV export** | Protected against spreadsheet formula injection |
| **Offline cache** | The service worker caches only the offline page, never private data |
| **Secrets** | `ANTHROPIC_API_KEY` is server-only and never sent to the browser |

## 👤 Author

**Arianit Xhafa**, Computer Science &amp; Engineering student at the University of Mitrovica "Isa Boletini", Kosovo

[![Portfolio](https://img.shields.io/badge/Portfolio-arianitxhafa.vercel.app-3B82F6?style=flat-square&logo=vercel&logoColor=white)](https://arianitxhafa.vercel.app)
[![GitHub](https://img.shields.io/badge/GitHub-Arianitxhafa-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/Arianitxhafa)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Arianit_Xhafa-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/arianit-xhafa-910228408)

<div align="center">
<sub>If you find this project useful, a ⭐ on the repo is appreciated.</sub>
</div>
