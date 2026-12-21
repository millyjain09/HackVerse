# HackVerse — Hackathon Management Portal

A full-stack Progressive Web App (PWA) for organizing, managing, and participating in hackathons—connecting **Admins**, **Participants**, and **Judges** in one unified platform.

- **Live Frontend (Vercel):** https://hack-verse-zeta.vercel.app/
- **Live Backend (Render):** https://hackverse-wqbz.onrender.com/

---

## Features

### Public Website & Authentication
- Landing page with hackathon overview, benefits, and event listings
- Email & password login/signup plus **Google** and **GitHub** OAuth (`Passport.js`)
- Public Judge Invitation acceptance page (`/judge-invite/accept`) with automated credential delivery

### Participant Portal
- **Dashboard & Explorer:** Browse hackathons, view rules, team size limits, and live announcements
- **4-Step Team Registration with Email OTP:** Create a new squad or join via invite code, verify email with a 6-digit OTP (60s validity), and register
- **My Teams & Workspace:** Manage squad members, share invite codes, and track team validity
- **Project Submissions & Application Tracker:** Submit project details, repos, live demo, and pitch video; track review status and judge feedback
- **Profile:** Manage bio, skills, education, social links, and profile completion strength
- **Certificates:** Download verified A4 PDF certificates once a hackathon completes and an admin marks the participant **Present** for that hackathon

### Judge Portal
- **Invitation Acceptance Flow:** Invited judges receive an email link and must accept before gaining access and receiving login credentials
- **Evaluation Dashboard:** Filter pending vs. scored projects, evaluate using a 4-dimension rubric (Innovation, UI/UX, Technical Architecture, Feasibility — 0–25 each), and submit feedback

### Admin Portal
- **Dashboard & Reports:** Real-time metrics, registration charts, and submission analytics
- **Hackathon & Team Management:** Create/edit hackathons and monitor team validity
- **Judge Management:** Invite judges via email, view pending/approved status, approve/reject, or remove
- **Submissions & Score Override:** Inspect project deliverables by hackathon folder and edit judge scores/feedback
- **Per-Hackathon Attendance:** Mark participants **Present / Absent** separately for each hackathon (controls certificate eligibility)
- **Users, Roles, Announcements & Settings**

### Progressive Web App (PWA)
- Installable on desktop and mobile (`manifest.webmanifest`, `pwa-192.png`, `pwa-512.png`, and `sw.js` service worker)

---

## Tech Stack

- **Frontend:** React 19, Vite, React Router, Redux Toolkit, Axios, Tailwind CSS, Bootstrap 5, Lucide Icons, Chart.js, Recharts, Framer Motion, jsPDF, html2canvas
- **Backend:** Node.js, Express 5, Mongoose, JWT, `bcryptjs`, Passport (`passport-google-oauth20`, `passport-github2`), `express-validator`, Helmet, CORS
- **Database:** MongoDB Atlas (with `mongodb-memory-server` automatic local fallback + sample data seeding)
- **Email:** Brevo / Resend HTTPS API (for cloud hosts like Render) and Nodemailer Gmail SMTP

---

## Project Structure

```text
├── backend/
│   ├── config/          # DB connection (Atlas + local fallback), env, Passport OAuth
│   ├── controllers/     # Auth, registration/OTP, hackathon controllers
│   ├── middleware/      # JWT protect, role authorization, error handler
│   ├── models/          # User, Hackathon, Team, Submission, Announcement, Otp
│   ├── routes/          # auth, admin, hackathons, registration, submission, team, announcement
│   ├── scripts/         # Seed scripts (seedAdmin, seedAll)
│   ├── services/        # Auth service
│   ├── tests/           # API & Playwright E2E QA suites
│   └── utils/           # Mailer (Brevo/Resend/SMTP), JWT, team validation, ApiError/ApiResponse
├── frontend/
│   ├── public/          # PWA manifest, service worker (sw.js), icons
│   └── src/             # Pages (public, participant, judge, admin), components, services, styles
├── dev.js               # Runs backend & frontend concurrently for local dev
└── package.json
```

---

## Local Development Setup

### 1. Install Dependencies
```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

### 2. Configure Environment Variables

Create `backend/.env` (never commit `.env` files):
```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d

# Email (SMTP for local dev, or BREVO_API_KEY / RESEND_API_KEY for production)
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_16_char_app_password
BREVO_API_KEY=

# Frontend URL & CORS
CLIENT_URL=http://localhost:5173
CORS_ORIGIN=http://localhost:5173

# OAuth (Google & GitHub)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GITHUB_CALLBACK_URL=http://localhost:5000/api/auth/github/callback

# Admin Seed
ADMIN_NAME=Admin
ADMIN_EMAIL=admin@hackathon.com
ADMIN_PASSWORD=your_admin_password
```

Create `frontend/.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 3. Run Locally
```bash
npm run dev
```
- **Frontend:** http://localhost:5173
- **Backend:** http://localhost:5000

*(If `MONGO_URI` is not reachable locally in development, the backend automatically starts an embedded MongoDB server and seeds sample data.)*

---

## Build & Tests

```bash
# Frontend production build
npm run build --prefix frontend

# Backend isolated API tests
node --test backend/tests/qa.api.test.mjs
```
