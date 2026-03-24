# LIFE RPG

**LIFE RPG** is a gamified productivity web app that turns real-life tasks into quests. Complete quests to earn XP, level up, build streaks, unlock badges, and customize your avatar.

## Tech stack 

- **Frontend**: React + Tailwind CSS (Vite)
- **Backend**: Node.js + Express
- **Database**: MongoDB (Mongoose)
- **Auth**: JWT + bcrypt password hashing

## Project structure

```
LIFE-RPG/
  backend/
    src/
      config/
      controllers/
      middleware/
      models/
      routes/
      utils/
    server.js
    package.json
    .env.example
  frontend/
    src/
      api/
      components/
      pages/
      styles/
      utils/
    index.html
    vite.config.js
    tailwind.config.js
    postcss.config.js
    package.json
  package.json
  .gitignore
```

## Setup guide (step-by-step)

### 1) Prereqs

- Node.js 18+ (recommended)
- MongoDB running locally **or** a MongoDB Atlas connection string

### 2) Install dependencies

From `LIFE-RPG/`:

```bash
npm run install:all
```

### 3) Configure environment variables

Create `LIFE-RPG/backend/.env` based on `backend/.env.example`.

Optional: create `LIFE-RPG/frontend/.env` based on `frontend/.env.example` if your backend URL differs from `http://localhost:4000`.

### 4) Run the backend

```bash
npm run dev:backend
```

Backend runs on `http://localhost:4000`.

### 5) Run the frontend

In a second terminal:

```bash
npm run dev:frontend
```

Frontend runs on `http://localhost:5173`.

### 6) Seed sample data (optional)

```bash
npm run seed
```

This creates a demo user and a few quests.

Demo credentials:

- **Email**: `demo@liferpg.app`
- **Password**: `Password123!`

## Database schema (MongoDB / Mongoose)

### `User`

- **Identity**: `email` (unique), `username`, `passwordHash`
- **Progression**: `totalXp`, `level`, `levelXp`, `nextLevelXp`
- **Streak**: `streakCount`, `lastStreakDate` (YYYY-MM-DD)
- **Stats**: `tasksCompleted`, `achievementsUnlocked[]`
- **Avatar**: `avatar.theme`, `avatar.accent`, `avatar.badgeFrame`, `avatar.unlockedThemes[]`
- **Settings**: `settings.timezoneOffsetMinutes`, `settings.remindersEnabled`

### `Task` (Quest)

- **Ownership**: `userId`
- **Quest details**: `title`, `notes`, `difficulty` (easy/medium/hard), `questType` (daily/longterm)
- **Rewards**: `xpReward`
- **Scheduling**: `dueAt`, `reminderMinutesBefore`
- **Completion**: `isCompleted`, `completedAt`
- **Daily reset support**: `dayKey` (YYYY-MM-DD) for daily quests

### `Notification`

- **Ownership**: `userId`
- **Type**: `reminder` | `dailyReset` | `achievement` | `levelUp`
- **Content**: `title`, `body`
- **State**: `createdAt`, `readAt`
- **Meta**: `meta` object for extra info

## API routes (backend)

Base URL: `http://localhost:4000`

### Auth

- **POST** `/api/auth/register`
  - Body: `{ email, username, password, timezoneOffsetMinutes? }`
  - Returns: `{ token, user }`
- **POST** `/api/auth/login`
  - Body: `{ email, password, timezoneOffsetMinutes? }`
  - Returns: `{ token, user }`
- **GET** `/api/auth/me`
  - Header: `Authorization: Bearer <token>`
  - Returns: `{ user }`

### Dashboard / User

- **GET** `/api/users/dashboard`
  - Header: `Authorization: Bearer <token>`
  - Returns: `{ user, today, activeTasks, achievementsCatalog }`
- **PUT** `/api/users/avatar`
  - Header: `Authorization: Bearer <token>`
  - Body: `{ theme?, accent?, badgeFrame? }`
  - Returns: `{ avatar }`

### Tasks (Quests)

- **GET** `/api/tasks`
  - Header: `Authorization: Bearer <token>`
  - Returns: `{ tasks, today }` (daily tasks filtered to today)
- **POST** `/api/tasks`
  - Header: `Authorization: Bearer <token>`
  - Body: `{ title, notes?, difficulty, questType, dueAt?, reminderMinutesBefore? }`
  - Returns: `{ task }`
- **PUT** `/api/tasks/:id`
  - Header: `Authorization: Bearer <token>`
  - Body: partial update of create body
  - Returns: `{ task }`
- **DELETE** `/api/tasks/:id`
  - Header: `Authorization: Bearer <token>`
  - Returns: `{ ok: true }`
- **POST** `/api/tasks/:id/complete`
  - Header: `Authorization: Bearer <token>`
  - Returns: `{ task, user, newlyUnlocked, leveledUp }`

### Notifications

- **GET** `/api/notifications?limit=50`
  - Header: `Authorization: Bearer <token>`
  - Returns: `{ notifications }`
- **POST** `/api/notifications/read`
  - Header: `Authorization: Bearer <token>`
  - Body: `{ ids: string[] }`
  - Returns: `{ ok: true }`
- **GET** `/api/notifications/due-soon?horizonMinutes=120`
  - Header: `Authorization: Bearer <token>`
  - Returns: `{ reminders, now }`

