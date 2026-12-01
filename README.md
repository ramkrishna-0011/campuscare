# CampusCare - Complaint & Suggestion Management System

**Technocrats Institute of Technology (Department of Computer Applications), RGPV Bhopal (M.P.)**

## Tech Stack (Matching Synopsis)
- **Frontend**: Next.js 15 + TypeScript + Tailwind CSS (`campuscare-frontend`, port `3000`)
- **Backend**: Java 17 target + Spring Boot 3.5.7 + Spring Security (JWT + BCrypt) + Spring Data JPA / Hibernate (`campuscare-backend`, port `8080`)
- **Database**: PostgreSQL 18 (`campuscare_db`, port `5432`)

## Database Tables (Auto-managed by JPA/Hibernate)
1. `users`
2. `departments`
3. `complaint_categories`
4. `complaints`
5. `complaint_assignments`
6. `complaint_status_history`
7. `feedback`

## Quick Start
1. Run `setup-postgres.bat` once to create `campuscare_db` with your PostgreSQL password.
2. Double-click `start-campuscare.bat` (or `start-campuscare-silent.vbs`) to launch both Spring Boot + Next.js and open `http://localhost:3000`.
3. Run `setup-autostart.bat` to auto-start silently whenever Windows boots.
4. Run `stop-campuscare.bat` to stop both servers.

## ☁️ Easy Cloud & Docker Deployment
See **[DEPLOY.md](./DEPLOY.md)** for step-by-step instructions to deploy effortlessly on:
- **Vercel (Frontend) + Render (Spring Boot Docker) + Neon/Render (PostgreSQL)** — 100% Free Tier ready
- **1-Click Render Blueprint** via `render.yaml`
- **1-Command Docker Compose** via `docker compose up -d --build`

## Pre-Seeded Demo Accounts
- **Student**: `ramkrishna@titbhopal.edu` / `student123`
- **Faculty / HOD**: `rohit.khare@titbhopal.edu` / `faculty123`
- **Admin**: `admin@titbhopal.edu` / `admin123`
