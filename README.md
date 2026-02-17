# SportzLive — Real-time Match Dashboard

A full-stack sports dashboard featuring live WebSocket match updates, commentary feeds, and a minimalist design system. This project is split into a **Node.js/Express backend** and a **Next.js frontend**.

## 🏗️ Project Structure

```text
Websockets/
├── backend/    # Express server, PostgreSQL (Drizzle), WebSockets
└── frontend/   # Next.js 15 (App Router), Tailwind CSS
```

---

## 🚀 Quick Start

### 1. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure your `.env` file with your `DATABASE_URL` and `ARCJET_KEY`.
4. Run the development server:
   ```bash
   npm run dev
   ```
   *The backend will run on `http://localhost:8000`*

### 2. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
   *The frontend will run on `http://localhost:3000`*

---

## 🔋 Features

- **Real-time Updates**: Live score and commentary updates via WebSockets.
- **Match Management**: REST API for managing sports fixtures and play-by-play data.
- **Security**: Integrated with **Arcjet** for rate limiting and bot protection.
- **Database**: Type-safe database operations using **Drizzle ORM** and **PostgreSQL**.
- **Modern UI**: A clean, dark-mode dashboard built with **Tailwind CSS** and **Next.js**.

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, React 19, Tailwind CSS, WebSockets
- **Backend**: Node.js, Express 5, WS (WebSocket library), Zod
- **Database**: PostgreSQL, Drizzle ORM
- **Security**: Arcjet (Rate Limiting, Bot Protection)
