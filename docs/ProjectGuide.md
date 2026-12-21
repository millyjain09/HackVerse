# HackVerse — Complete Project Guide

This document explains **every feature**, **what technologies were used and why**, and **how the entire system works** from local development to live production.

---

## 1. What Is HackVerse?

**HackVerse** is a full-stack **Progressive Web App (PWA)** for running hackathons end-to-end. It provides three role-based portals plus public pages:

- **Public Website:** Event discovery, login/signup (email + Google/GitHub OAuth), and judge invitation acceptance.
- **Participant Portal:** Browse hackathons, register via 6-digit email OTP, create/join teams with invite codes, submit projects, manage profile, and download PDF certificates.
- **Judge Portal:** Accept admin invitations, review assigned submissions, and score projects on a 4-part rubric.
- **Admin Portal:** Manage hackathons, teams, judges, participants, per-hackathon attendance, submissions (including score editing), announcements, and analytics.

---

## 2. Live Architecture

```text
User Browser (PWA)
   │
   ▼
Frontend (React + Vite on Vercel: https://hack-verse-zeta.vercel.app)
   │  HTTPS REST calls (Axios + Bearer JWT / Cookies)
   ▼
Backend API (Node.js + Express on Render: https://hackverse-wqbz.onrender.com)
   ├──► MongoDB Atlas (Cloud Database)
   ├──► Brevo HTTPS API (Port 443) / Gmail SMTP (OTP & Judge Emails)
   └──► Google & GitHub OAuth 2.0
```

---

## 3. Tech Stack — What We Used & Why

### Frontend (`frontend/`)
| Technology | Why We Used It |
| :--- | :--- |
| **React 19 + Vite** | Fast component-based UI with instant Hot Module Replacement (HMR) in dev and optimized production bundles. |
| **React Router DOM v7** | Client-side routing with role-protected routes (`ProtectedRoute.jsx`) for Public, Participant, Judge, and Admin portals. |
| **Redux Toolkit** | Centralized authentication state (`authSlice.js` — `login`, `signup`, `loadUser`, `logout`) shared across all pages. |
| **Axios** | HTTP client (`services/api.js` and `app/api/axios.js`) with automatic Bearer token injection, `withCredentials`, and a `45s` timeout to handle Render cold starts. |
| **Tailwind CSS + Bootstrap 5** | Utility classes + responsive grid/modal primitives for mobile, tablet, and desktop layouts (`<= 991px` mobile drawer). |
| **Lucide React & React Icons** | Lightweight, consistent vector icons across dashboards, sidebars, and forms. |
| **Chart.js / Recharts** | Interactive analytics charts on the Admin Dashboard and Reports pages. |
| **jsPDF + html2canvas** | Converts the styled HTML certificate card directly into a downloadable landscape A4 PDF in the browser. |
| **React Toastify & Framer Motion** | Non-blocking toast notifications and smooth UI transitions. |
| **PWA (`manifest.webmanifest` + `sw.js`)** | Allows users to install HackVerse as a standalone app on mobile/desktop with offline app-shell caching. |

### Backend (`backend/`)
| Technology | Why We Used It |
| :--- | :--- |
| **Node.js + Express 5** | Fast, lightweight REST API server with clean route/controller/middleware separation. |
| **MongoDB + Mongoose** | Flexible document database for users, teams, hackathons, submissions, announcements, and TTL-indexed OTPs. |
| **MongoMemoryServer (dev fallback)** | Automatically spins up an in-memory MongoDB server locally when Atlas isn't reachable, and auto-seeds sample data (`seedAll.js`) so local setup works out of the box. |
| **JWT (`jsonwebtoken`) + `bcryptjs`** | Stateless authentication tokens + salted password hashing (`10` salt rounds). |
| **Passport.js (`passport-google-oauth20`, `passport-github2`)** | Standard OAuth 2.0 social login integration. |
| **Brevo HTTPS API + Nodemailer SMTP** | `mailer.js` uses Brevo over HTTPS (port `443`) in cloud production (since Render Free Tier blocks outbound SMTP ports `25/465/587`) and falls back to Gmail SMTP (`465`/`587`) locally. |
| **Helmet, CORS, Express Validator, Morgan** | Security headers, strict origin allowlisting, request input validation, and HTTP request logging. |

---

## 4. Every Feature & How It Works

### A. Authentication & Cross-Domain OAuth
1. **Email/Password Login & Signup:**
   - Passwords are validated and hashed in `User.js` (`pre('save')`).
   - Login (`auth.service.js`) returns a signed JWT and user profile; the frontend stores the token in `localStorage` and Redux state.
2. **Google & GitHub OAuth (Cross-Domain Vercel ↔ Render):**
   - `auth.routes.js` remembers the originating frontend URL in a cookie (`oauth_client_origin`).
   - On callback, `auth.controller.js` issues a JWT cookie (`sameSite: "none", secure: true` in production, `trust proxy` enabled in `app.js`) **and** appends `#token=<jwt>` in the redirect URL hash.
   - `authSlice.js` (`loadUser`) reads `#token=...`, saves it to `localStorage`, cleans the URL with `history.replaceState`, and calls `/api/auth/me`. This ensures OAuth works even when browsers block third-party cookies.

### B. 4-Step Hackathon Registration & Email OTP (`registrationcontroller.js`)
1. Participant chooses **Create a New Squad** or **Join an Existing Squad**, enters profile details, and clicks **Send Verification OTP**.
2. Backend (`POST /api/send-otp`):
   - Validates email and checks that the user isn't already registered for that hackathon.
   - Generates a random 6-digit code and sends it via `mailer.js` (subject includes a timestamp like `[12:10:43 PM]` so Gmail doesn't group multiple OTP emails into one thread).
   - **Saves the OTP in MongoDB (`Otp` model) only after SMTP/Brevo accepts the email**, ensuring the 60-second validity timer starts accurately.
3. Participant enters the 6-digit OTP (frontend strips spaces/non-digits automatically) and submits (`POST /api/register`):
   - Backend verifies the OTP exists, matches, and is within 60 seconds, then marks `user.isVerified = true`, creates or joins the `Team`, and increments the hackathon's participant count.

### C. Team Validity & Project Submissions (`teamValidation.js`, `submission.routes.js`)
- Individual submissions are disabled—participants must belong to a valid `Team`.
- `evaluateTeamValidity()` checks that all team members are email-verified and the member count is within the hackathon's `minSize`–`maxSize` range.
- Verified teams can submit their project (`title`, `tagline`, `problem`, `solution`, `techStack`, GitHub repos, live demo URL, pitch video).

### D. Judge Invitation → Acceptance → Credentials Flow
1. **Admin Invites Judge (`POST /api/admin/judges/invite`):**
   - Validates name (`3–50` chars) and email.
   - Creates/updates the user with `role: 'judge'`, `status: 'pending'`, `invitedByAdmin: true`, and a 7-day `judgeInviteToken`.
   - Emails the judge an invitation with **Accept** and **Decline** links (`/judge-invite/accept?token=...`).
2. **Judge Responds (`JudgeInviteAccept.jsx` → `POST /api/auth/judge-invite/respond-token`):**
   - **Accept:** Sets `status: 'approved'`, generates a temporary password, emails the login credentials (email + password + login link), and displays them on-screen so the judge can log in immediately.
   - **Decline:** Sets `status: 'rejected'` and clears the invite token.
3. **Judge Evaluation (`judge/Dashboard.jsx`):**
   - Approved judges score projects across 4 dimensions (`0–25` each, `100` total) + written feedback (`PATCH /api/submissions/:id/score`).

### E. Admin Score Override (`admin/Submissions.jsx`)
- Admins can browse submissions grouped by hackathon folder, inspect full project details, and click **Edit Score / Edit Judge Score** to adjust any of the 4 rubric scores or feedback (`PATCH /api/submissions/:id/score`).

### F. Per-Hackathon Attendance & Certificates (`admin/Users.jsx`, `Certificate.jsx`)
- `User.js` stores a `hackathonAttendance` map (`hackathonId -> boolean`).
- In **Admin → Users**, the admin selects a hackathon from the dropdown and marks each user **Present** or **Absent** for that specific hackathon (`PATCH /api/admin/users/:id/attendance`).
- In **Participant → Certificates**:
  - Certificates are **hidden** until a hackathon is completed **and** the participant is marked **Present** for that specific hackathon.
  - Once eligible, the participant can preview and download the official A4 PDF certificate.

### G. Responsive Design & PWA
- **Responsive Sidebar & Mobile Drawer (`circle-theme.css`):** At `<= 991px`, the desktop sidebar converts into a clean top bar + slide-out drawer across Participant, Judge, and Admin portals. On mobile, the top navbar uses `position: relative` so it hides naturally on scroll.
- **PWA (`manifest.webmanifest`, `sw.js`):** Registers a service worker in production builds (`main.jsx`) that caches static shell files while keeping all `/api/*` requests network-only.

---

## 5. Database Models (`backend/models/`)

- **`User`:** `fullName`, `email`, `password`, `role` (`participant` | `judge` | `admin`), `status` (`active` | `pending` | `approved` | `rejected` | `suspended`), `provider`, `googleId`, `githubId`, `isVerified`, `isPresent`, `hackathonAttendance` (Map), `invitedByAdmin`, `judgeInviteToken`, `judgeInviteExpires`, `college`, `course`, `location`, `skills`, `registeredHackathons`, `teams`.
- **`Hackathon`:** Event title, dates, location, `teamSize`, status, participants/submissions counts, organizers.
- **`Team`:** `name`, `inviteCode`, `hackathonId`, `leader`, `members`, `minSize`, `maxSize`, `status`.
- **`Submission`:** `title`, `tagline`, `problem`, `solution`, `techStack`, repo/demo/video links, `hackathonId`, `teamId`, `scores` (`innovation`, `uiUx`, `techStack`, `feasibility`, `totalScore`), `feedback`, `status`.
- **`Otp`:** `email`, `otp`, `createdAt` (60s TTL).
- **`Announcement`:** Portal-wide announcements managed by Admin.

---

## 6. Deployment & Environment Variables Reference

### Backend (Render — Root Directory: `backend`)
- **Build:** `npm install` | **Start:** `npm start`
- **Required Env Vars:**
  - `NODE_ENV=production`
  - `MONGO_URI` (MongoDB Atlas URI; ensure Atlas Network Access allows `0.0.0.0/0`)
  - `JWT_SECRET`, `JWT_EXPIRES_IN=7d`
  - `EMAIL_USER` (must match your verified Brevo sender email)
  - `BREVO_API_KEY` (for HTTPS email delivery on Render)
  - `CLIENT_URL`, `CORS_ORIGIN` (`https://hack-verse-zeta.vercel.app`)
  - `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`
  - `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `GITHUB_CALLBACK_URL`

### Frontend (Vercel — Root Directory: `frontend`)
- **Build:** `npm run build` | **Output:** `dist`
- **SPA Routing:** Configured in `frontend/vercel.json` (`/* -> /index.html`)
- **Required Env Var:**
  - `VITE_API_BASE_URL=https://hackverse-wqbz.onrender.com/api`
