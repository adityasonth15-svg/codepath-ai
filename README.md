# CodePath AI — Interactive Python Learning Platform

**Master Python from Beginner to Pro.**

CodePath AI is an interactive educational platform engineered to help students and developers understand Python through visual execution, hands-on code challenges, timed assessments, structured roadmaps, and AI-assisted mentoring.

## Live Website

Access the published platform directly:  
**[https://codepath-ai-interactive-python-learning-platform.ai.studio](https://codepath-ai-interactive-python-learning-platform.ai.studio)**

---

## Key Features

### Core Learning
- **22-Topic Python Roadmap & Studio**: Split-screen curriculum spanning **Beginner (10)**, **Intermediate (6)**, and **Advanced (6)** tiers with structured lessons, common pitfalls, micro-exercises, and a live Python editor.
- **Python Code Playground**: Write and execute real Python code powered by Pyodide WebAssembly with starter templates, keyboard shortcuts (`Ctrl+Enter`), instant console output, and saved code snippets.
- **Dynamic Code Visualizer**: Step-by-step execution tracer powered by `sys.settrace` to inspect line execution, variable state, call stacks, and `stdout` frame by frame.
- **Quick Reference Cheatsheet**: Searchable reference for Python built-ins, string methods, list methods, dictionary methods, and keywords with one-click Playground execution.

### Practice & Assessments
- **Timed Coding Test Series**: Algorithmic Python exams with a live countdown timer (plus an untimed custom practice mode), automated hidden test-case grading, and post-test AI code reviews.
- **Code Games**: Six rapid-fire mental tracing drills including *Predict the Output*, *Find the Error*, *Fill in the Blank*, and *Debugging*.
- **Practice Arena**: 24 randomized Easy, Medium, and Hard Python multiple-choice questions with instant explanations and accuracy tracking.
- **Interview Prep & Flashcards**: 24 placement-ready Python interview questions with clean code solutions and an active-recall flashcard study mode.

### Guidance, AI & Accounts
- **AI Python Tutor & Debugger**: Gemini-powered Python mentor supporting contextual code questions, structured traceback root-cause analysis, and runnable fixes.
- **What After Python? Career Roadmaps**: Six curated post-Python specialization tracks with learning sequences, core libraries, portfolio project ideas, and career paths.
- **Guest Mode & Full Student Accounts**: Explore immediately in Guest Mode (with automatic XP/topic carry-over on sign-up), log in with 1-Click Demo Student Login, or create a free account backed by salted `PBKDF2-SHA512` password hashing and SQLite persistence.
- **Progress Analytics & JSON Backup**: Track XP, levels, daily streaks, achievement badges, activity history, and export/import personal JSON backups.
- **50 / 25 / 25 UI Design System**: High-contrast architectural interface built around a **50% Black / 25% White / 25% Yellow** ratio, with two additional 50/25/25 workspace theme presets (*Navy · Ivory · Coral* and *Forest · Cream · Gold*).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS 4, Lucide Icons, Motion |
| **Python Runtime** | Pyodide (WebAssembly Python interpreter & `sys.settrace` execution engine) |
| **Backend** | Node.js, Express 4, `tsx` |
| **Database** | Built-in Node SQLite (`node:sqlite` with WAL mode in `.codepath_data/codepath.sqlite`) |
| **AI Integration** | `@google/genai` (server-side proxy routes for Tutor, Debugger, and Code Review) |

---

## Project Structure

```text
.
├── server.ts                        # Express API server & Vite middleware entry point
├── server/
│   ├── ai.ts                        # Gemini AI tutor, error debugger & code review logic
│   └── db.ts                        # SQLite schema, sessions, PBKDF2 hashing & snapshots
├── src/
│   ├── App.tsx                      # Main shell, responsive sidebar, global search & routing
│   ├── index.css                    # 50/25/25 CSS tokens, surface utilities & theme presets
│   ├── context/
│   │   ├── AuthContext.tsx          # Guest limits, account state, XP & progress sync
│   │   └── ThemeContext.tsx         # Persistent 50/25/25 theme preset switcher
│   ├── lib/
│   │   └── pyodideRunner.ts         # Pyodide execution, tracing & test-case grading engine
│   ├── data/                        # Roadmap lessons, cheatsheet, games, tests & careers
│   ├── types/                       # Shared TypeScript interfaces
│   └── components/                  # Modular views (Dashboard, Roadmap, Playground,
│                                    # Visualizer, TestSeries, Games, Practice, Tutor, etc.)
├── .env.example                     # Required environment variable template
└── package.json                     # Scripts and dependencies
```

---

## Getting Started

### Prerequisites
- **Node.js 22.5+** (required for built-in `node:sqlite`)
- **npm** (or **bun**)
- A **Gemini API key** for the AI Python Tutor, Debugger, and Post-Test Code Review features

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and add your Gemini API key:
   ```bash
   cp .env.example .env
   ```
   ```env
   GEMINI_API_KEY="your_gemini_api_key_here"
   APP_URL="https://codepath-ai-interactive-python-learning-platform.ai.studio"
   ```

3. **Start the application**
   ```bash
   npm run dev
   ```
   Or access the live published platform directly at **[https://codepath-ai-interactive-python-learning-platform.ai.studio](https://codepath-ai-interactive-python-learning-platform.ai.studio)**.

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Express backend with Vite middleware on port `3000` |
| `npm run build` | Builds the production frontend bundle into `dist/` |
| `npm run start` | Runs the production server (`node server.ts`) |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`) |
| `npm run clean` | Removes build artifacts (`dist/` and `server.js`) |

---

## API Overview

| Endpoint | Method | Auth | Purpose |
| :--- | :---: | :---: | :--- |
| `/api/auth/signup` | `POST` | Public | Register a new student account (supports guest progress carry-over) |
| `/api/auth/login` | `POST` | Public | Authenticate and issue a Bearer session token |
| `/api/auth/demo` | `POST` | Public | Sign in to the pre-populated demo student account |
| `/api/auth/logout` | `POST` | Bearer | Invalidate the active session token |
| `/api/auth/me` | `GET` | Bearer | Fetch the full user profile, progress, snippets, games, and tests |
| `/api/user/profile` | `PATCH` | Bearer | Update display name, learning goal, or avatar badge |
| `/api/user/progress/complete-topic` | `POST` | Bearer | Mark a roadmap topic complete and award XP/badges |
| `/api/user/progress/code-run` | `POST` | Bearer | Record a Python execution run |
| `/api/user/progress/quiz-result` | `POST` | Bearer | Record Practice Arena MCQ scores |
| `/api/user/games` | `POST` | Bearer | Save a Code Games session result |
| `/api/user/tests` | `POST` | Bearer | Save a Timed Coding Test Series scorecard |
| `/api/user/snippets` | `POST` | Bearer | Save a reusable Python snippet |
| `/api/user/snippets/:id` | `DELETE` | Bearer | Delete a saved Python snippet |
| `/api/user/export` | `GET` | Bearer | Export account progress and snippets as JSON |
| `/api/user/import` | `POST` | Bearer | Restore account progress and snippets from JSON |
| `/api/user/reset` | `POST` | Bearer | Reset all learning progress for the current account |
| `/api/ai/tutor` | `POST` | Public | Context-aware Gemini Python tutoring chat |
| `/api/ai/debug` | `POST` | Bearer | Structured Python traceback analysis & runnable fix |
| `/api/ai/code-review` | `POST` | Bearer | Post-test Gemini code review with complexity feedback |

---

## Project Credits

**College CSE Mini Project**  
**Department:** Department of Computer Science & Engineering  
**College:** Guru Nanak Dev Engineering College, Bidar (VTU Belagavi)

- **Group Number**: `G-8`
- **Team Name**: Team CodePath AI
- **Team Members & USNs**:
  - Aditya Sonth (`3GN24CS007`)
  - Amit (`3GN24CS016`)
  - Aditya Patil (`3GN24CS008`)
- **Project Guide**: Prof. Aishwarya
- **Published URL**: [https://codepath-ai-interactive-python-learning-platform.ai.studio](https://codepath-ai-interactive-python-learning-platform.ai.studio)
