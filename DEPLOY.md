# 🚀 CampusCare Deployment Guide

CampusCare (`Next.js + TypeScript` + `Java 17 Spring Boot` + `PostgreSQL`) is ready for **free cloud hosting** as well as **Docker** and **local Windows deployment**.

---

## Option 1: Easiest Free Cloud Deployment (GitHub + Vercel + Render + Neon)

### Step A — Push Code to GitHub
```bash
cd C:\Users\91977\.gemini\antigravity\scratch\campuscare
git init
git add .
git commit -m "Initial CampusCare Next.js + Spring Boot + PostgreSQL release"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/campuscare.git
git push -u origin main
```

### Step B — Free PostgreSQL Database (Neon or Render)
1. Go to **https://neon.tech** (or **Render PostgreSQL**) and create a free database named `campuscare_db`.
2. Copy the PostgreSQL connection string (`postgresql://user:pass@host/campuscare_db?sslmode=require`).

### Step C — Deploy Spring Boot Backend on Render (Docker)
1. Go to **https://render.com** -> **New +** -> **Web Service** -> Connect your GitHub repo.
2. Set **Root Directory** to `campuscare-backend` and **Runtime** to `Docker`.
3. Add Environment Variables:
   - `DATABASE_URL` = *(paste your Neon / Render PostgreSQL URL)*
   - `JWT_SECRET` = *(any random 40+ character string)*
   - `CORS_ORIGINS` = `https://*.vercel.app`
4. Deploy and copy your live backend URL (e.g. `https://campuscare-backend.onrender.com`).
5. Verify `/api/health` returns `{"success":true,"data":{"status":"UP","database":"PostgreSQL Connected"}}`.

### Step D — Deploy Next.js + TypeScript Frontend on Vercel
1. Go to **https://vercel.com** -> **Add New Project** -> Import your GitHub repo.
2. Set **Root Directory** to `campuscare-frontend`.
3. Add Environment Variable:
   - `BACKEND_URL` = `https://campuscare-backend.onrender.com`
4. Click **Deploy**. Your live CampusCare URL is ready!

---

## Option 2: 1-Click Render Blueprint (`render.yaml`)
1. Push the repository to GitHub.
2. In Render Dashboard, click **New +** -> **Blueprint** and select your repository.
3. Render automatically provisions PostgreSQL + Spring Boot Backend + Next.js Frontend from `render.yaml`.
*(Note: If Render gives an internal `hostport`, ensure `BACKEND_URL` includes `http://` if using internal hostport or set `BACKEND_URL` to your `https://campuscare-backend.onrender.com` URL).*

---

## Option 3: 1-Command Docker Compose (VPS / Local)
```bash
docker compose up -d --build
```
- Frontend: `http://localhost:3000`
- Backend: `http://localhost:8080/api/health`
- PostgreSQL: `localhost:5432` (`campuscare_db`)
