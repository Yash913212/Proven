# Proven

> **Verify Real Skills, Prevent Resume Fraud.** A premium, ultra-modern, and highly interactive skill verification platform powered by AI.

---

## Full-Stack Application

This repository contains a React frontend and Node.js backend.

* **React Frontend (`/frontend`)**: The premium landing experience, challenge flow, and verification pages.
* **Persistent Full-Stack Application (`/frontend` & `/backend`)**: A robust MERN Stack (MongoDB, Express.js, React, Node.js) platform integrated with an LLM API for dynamic challenge generation and automated grading.

---

## Features & Visual System

* **Particle Backdrop System**: High-performance HTML5 Canvas physics network nodes adapting to light and dark modes dynamically.
* **Mouse-Trailing Cursor Aura**: Linear Interpolation (lerp) driven trailing gradient effect overlaying a premium glassmorphic viewport.
* **Spotlight Skill Cards**: Responsive bento grid available skills list highlighting details with custom CSS-variable based mouse spotlights.
* **Horizontal Auth Slider**: Fluid side-by-side sliding login panels switching effortlessly between student and administrator modes.
* **Optional 3D Shader Background**: Toggleable Three.js GLSL shader animation for an immersive background effect.
* **Toast Notification System**: Context-based toast notifications with auto-dismiss and type variants.
* **System Theme Detection**: Theme toggle cycles dark → system (follows OS) → light with reactive switching.

---

## Tech Stack & Dependencies

### Full-Stack Platform (`/frontend` & `/backend`)
* **Frontend**: React.js, React Router, Framer Motion, Axios, Three.js
* **Backend**: Node.js, Express.js
* **Database**: MongoDB (Mongoose ORM)
* **LLM Engine**: OpenRouter or Ollama (configurable via `LLM_PROVIDER`)

---

## Local Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env
```

Populate `.env`:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/proven
JWT_SECRET=your_jwt_secret_here
OPENROUTER_API_KEY=your_openrouter_key   # or set LLM_PROVIDER=ollama
```

Start:
```bash
npm run dev
```

### Frontend
```bash
cd frontend
npm install --legacy-peer-deps
npm start
```

Frontend: **http://localhost:3000**, Backend: **http://localhost:5000**

---

## Project Architecture

```
proven/
├── README.md
├── backend/
│   ├── server.js
│   ├── routes/           # Challenge, evaluation, auth routing
│   ├── models/           # MongoDB database models
│   ├── services/         # AI provider abstraction
│   └── middleware/       # Auth, validation, error handling
└── frontend/
    ├── public/
    └── src/
        ├── pages/        # Home, Challenge, Result, Card, Auth views
        ├── components/
        │   └── ui/       # Toast, ShaderAnimation, shared UI
        ├── App.js        # Root router, theme system, canvas
        └── App.css       # Global styles with dark/light tokens
```

---

## API Endpoints

| Method | Route | Description |
| :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Register user/admin |
| **POST** | `/api/auth/login` | Authenticate user/admin |
| **POST** | `/api/challenge/generate` | Generate a technical challenge via LLM |
| **POST** | `/api/challenge/quiz` | Generate quiz questions via LLM |
| **POST** | `/api/result/evaluate` | Evaluate answer and generate verified card |
| **GET** | `/api/result/card/:cardId` | Retrieve a public skill card |
| **GET** | `/api/result/history` | Fetch progress timeline by name |
