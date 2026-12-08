# JanSetu — Smart Civic Connect

**Tagline:** *Your City, Your Voice, Your Responsibility.*

JanSetu is a full-stack Smart Civic Complaint, Road & Traffic Monitoring, and Public Participation Platform connecting citizens with Municipal Corporations, city departments, and Traffic Authorities.

## Technology Stack

- **Frontend:** Next.js 15 (App Router, TypeScript), Tailwind CSS v4, Lucide React, Leaflet + OpenStreetMap (`campuscare-frontend`, port `3005`)
- **Backend:** Java 17 target, Spring Boot 3.5.7, Spring Security (JWT + BCrypt), Spring Data JPA / Hibernate, Spring Mail (`campuscare-backend`, port `8080`)
- **Database:** PostgreSQL (`jansetu_db`, port `5432`)

## Key Features

- **4 Role-Based Portals:** Citizen (`CITIZEN`), Municipal Officer (`MUNICIPAL_OFFICER`), Traffic Authority (`TRAFFIC_AUTHORITY`), City Admin (`ADMIN`)
- **Complaint Lifecycle & Auto-Routing:** 8-stage workflow (`SUBMITTED`, `UNDER_REVIEW`, `ACCEPTED`, `ASSIGNED`, `IN_PROGRESS`, `RESOLVED`, `REOPENED`, `REJECTED`), unique tracking IDs (`JS-...`), media attachments (photos/videos), work completion proof uploads, support & follow toggles, citizen feedback & ratings
- **Time-Based Escalation Scheduler:** Configurable 3-day inactivity reminders and 7-day automatic escalation to Senior Officer / Admin (never escalates resolved tickets)
- **OpenStreetMap + Leaflet Geolocation:** Interactive issue map, pin picker, privacy-first opt-in GPS capture, nearby Haversine civic issue discovery
- **Road & Traffic Management:** Potholes, traffic congestion, broken traffic signals, road blockages, authority-verified diversion routes, and traffic advisories
- **Public Participation & Social Events:** Citizen improvement ideas, community voting, moderated comments, cleanliness/tree-plantation event registration
- **Privacy & Security:** Citizen emails/phones never exposed on public feeds or maps; RBAC protection; administrative audit logs; privacy-safe sponsored awareness campaigns

## PostgreSQL Setup (`jansetu_db`)

1. Ensure PostgreSQL is running on `localhost:5432`.
2. Create the database:
   ```sql
   CREATE DATABASE jansetu_db;
   ```
3. Configure credentials in `campuscare-backend/config/application.properties` (kept local/untracked) or environment variables:
   - `DB_HOST=localhost`
   - `DB_PORT=5432`
   - `DB_NAME=jansetu_db`
   - `DB_USER=postgres`
   - `DB_PASSWORD=<your-postgres-password>`
   - Optional SMTP email alerts: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` (notifications safely fall back to the in-app notification center when SMTP is unset).

Tables are auto-created and normalized via Hibernate (`ddl-auto=update`) with initial Bhopal municipal seed data on first startup.

## Running Locally

### 1. Start Spring Boot Backend (Port `8080`)
```powershell
cd campuscare-backend
mvn clean package -DskipTests
java -jar target/campuscare-backend-1.0.0.jar
```

### 2. Start Next.js Frontend (Port `3005`)
```powershell
cd campuscare-frontend
npm install
npm run build
npm run start
```
Open `http://localhost:3005` in your browser. Next.js proxies `/api/*` requests cleanly (including multipart image/video uploads) to `http://127.0.0.1:8080`.

## Pre-Seeded Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| Citizen | `aarav@jansetu.in` | `citizen123` |
| Municipal Officer | `officer@jansetu.in` | `officer123` |
| Traffic Authority | `traffic@jansetu.in` | `traffic123` |
| Administrator | `admin@jansetu.in` | `admin123` |

## Docker Compose

See `docker-compose.yml` and [DEPLOY.md](./DEPLOY.md) for containerized deployment (`POSTGRES_DB=jansetu_db`, port `3005` frontend, port `8080` backend).
