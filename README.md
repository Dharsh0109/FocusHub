# 🎯 FocusHub – Advanced Virtual Study Room Platform

A production-level full-stack real-time collaborative study platform built with React, Node.js/Express, PostgreSQL (Prisma), and Socket.io.


## 🏗️ Architecture

focushub/
├── backend/                  # Node.js + Express + Prisma + Socket.io
│   ├── prisma/
│   │   └── schema.prisma     # DB schema (users, rooms, sessions, tasks, messages)
│   └── src/
│       ├── controllers/      # auth, users, rooms, tasks, sessions
│       ├── middleware/        # JWT auth, Joi validation
│       ├── routes/           # REST API routes with Swagger docs
│       ├── socket/           # Socket.io: chat, pomodoro sync, whiteboard
│       └── utils/            # Prisma client, JWT helpers, Swagger config
└── frontend/                 # React 18 + Tailwind CSS + Recharts
    └── src/
        ├── components/
        │   ├── auth/         # LoginForm, RegisterForm
        │   ├── common/       # Navbar, Modal, Button
        │   ├── dashboard/    # FocusStats (Recharts), Leaderboard
        │   └── studyroom/    # PomodoroTimer, ChatBox, Whiteboard, TaskPanel
        ├── context/          # AuthContext, RoomContext, ThemeContext
        ├── hooks/            # useFetch, useSocket
        ├── pages/            # Home, Login, Register, Dashboard, StudyRoom, Profile, NotFound
        ├── routes/           # AppRoutes with Protected/Guest guards
        ├── services/         # api.js (apiFetch wrapper for all endpoints)
        ├── socket/           # Socket.io client singleton
        └── utils/            # helpers, constants


## ✨ Features

| Feature | Details |
|---|---|
| 🔐 Auth | JWT + bcrypt, register/login, protected routes |
| 🏠 Study Rooms | Create public/private rooms, join with password, search/filter |
| ⏱️ Pomodoro Timer | Synchronized across all room members via Socket.io, 25/5, 50/10, 90/20 presets |
| 💬 Real-time Chat | Persistent messages stored in PostgreSQL, live via Socket.io |
| 🎨 Whiteboard | HTML5 Canvas collaborative drawing, eraser, color picker, clear all |
| ✅ Task Manager | Per-room and personal tasks, priorities (low/med/high), completion tracking |
| 📊 Focus Analytics | Area + bar charts (Recharts), daily/weekly focus minutes and sessions |
| 🏆 Leaderboard | Points earned per focus minute, streak tracking, top 50 users |
| 🤝 Partner Matching | Match users by shared interests set in profile |
| 🌙 Dark/Light Mode | ThemeContext with Tailwind dark class |

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL database (local or [Neon](https://neon.tech) / [Supabase](https://supabase.com))

### 1. Clone & Install

```bash
npm install          # installs concurrently at root
npm run install:all  # installs backend + frontend deps
```

### 2. Configure Backend
bash
cd backend
cp .env.example .env
# Edit .env with your DATABASE_URL and JWT_SECRET

### Frontend Environment
```bash
cd frontend
cp .env.example .env
# Set REACT_APP_API_URL, REACT_APP_SOCKET_URL, and REACT_APP_GOOGLE_CLIENT_ID
```

### 3. Run Database Migrations

bash
cd backend
npx prisma migrate dev --name init
npx prisma generate


### 4. Start Development

bash
# From root (runs both backend + frontend concurrently)
npm run dev

# Or individually:
cd backend && npm run dev    # http://localhost:5000
cd frontend && npm start     # http://localhost:3000


### 5. API Docs
Visit `http://localhost:5000/api/docs` for Swagger UI.



## 🗄️ Database Schema


users           → id, email, username, passwordHash, interests[], totalPoints, currentStreak
study_rooms     → id, name, subject, isPrivate, password, maxMembers, ownerId
room_members    → userId, roomId, role (owner/member)
pomodoro_sessions → userId, roomId, focusMins, breakMins, cycles, completedAt
focus_logs      → userId, date, focusMins, sessions, pointsEarned
tasks           → userId, roomId, title, priority, completed, dueDate
messages        → userId, roomId, content, type


## 🌐 Deployment

### Frontend → Vercel
```bash
cd frontend
npm run build
# Deploy build/ to Vercel (vercel.json handles SPA routing)
```

### Backend → Render
- Connect GitHub repo to Render
- Set root directory to `backend`
- Build: `npm install && npx prisma generate`
- Start: `npm start`
- Add env vars: `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`, `NODE_ENV=production`

### Database → Neon / Supabase / Railway
- Create a PostgreSQL instance
- Copy the connection string to `DATABASE_URL`
- Run `npx prisma migrate deploy` in production

---

## 🔌 Socket.io Events

| Event | Direction | Description |
|---|---|---|
| `room:join` | Client → Server | Join a room channel |
| `room:user_joined` | Server → Client | Broadcast new participant |
| `chat:message` | Bidirectional | Send/receive chat messages |
| `pomodoro:start` | Client → Server | Start synchronized timer |
| `pomodoro:started` | Server → Client | Broadcast timer state |
| `pomodoro:pause/resume` | Bidirectional | Pause/resume timer |
| `pomodoro:phase_changed` | Server → Client | Focus ↔ Break transition |
| `pomodoro:sync` | Server → Client | Sync state for late joiners |
| `whiteboard:draw` | Bidirectional | Broadcast canvas strokes |
| `whiteboard:clear` | Bidirectional | Clear canvas for all |

---

## 🛠️ Tech Stack

**Frontend:** React 18, React Router v6, Tailwind CSS, Recharts, React Hook Form, React Toastify, Framer Motion, Socket.io-client

**Backend:** Node.js, Express.js, Prisma ORM, PostgreSQL, Socket.io, JWT, bcryptjs, Helmet, CORS, express-rate-limit, Joi, Swagger

**DevOps:** Vercel (frontend), Render (backend), Neon/Supabase (database)
