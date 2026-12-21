
<div align="center">

#  HackVerse

### Discover. Collaborate. Innovate.

A modern, full-stack Hackathon Management Platform that connects participants, organizers, and judges through a unified digital ecosystem.

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_HackVerse-7C3AED?style=for-the-badge&logo=vercel&logoColor=white)](https://hack-verse-zeta.vercel.app/)
[![Backend](https://img.shields.io/badge/Backend-Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)](https://hackverse-wqbz.onrender.com/)

</div>

---

## 📌 Overview

**HackVerse** is a full-stack Progressive Web Application designed to simplify the complete hackathon lifecycle — from event discovery and team registration to project evaluation, attendance management, and certificate generation.

The platform provides dedicated role-based portals for **Participants, Admins, and Judges**, ensuring a seamless and organized hackathon experience.

---

## 🌐 Live Deployment

| Service | Platform | Link |
|---|---|---|
| Frontend | Vercel | [Explore HackVerse](https://hack-verse-zeta.vercel.app/) |
| Backend | Render | [Backend Server](https://hackverse-wqbz.onrender.com/) |
| Database | MongoDB Atlas | Cloud Database |

---

## ✨ Key Features

| Feature | Description |
|---|---|
| 🔐 Secure Authentication | JWT, Google OAuth, GitHub OAuth and role-based access control |
| 👥 Team Management | Create teams, join using invite codes and manage members |
| 📧 Email Verification | Secure registration with 6-digit OTP verification |
| 🏆 Hackathon Management | Create, discover, register and manage hackathons |
| 📂 Project Submission | Submit repositories, live demos and pitch videos |
| ⚖️ Judge Evaluation | Structured evaluation and feedback system |
| 📊 Analytics Dashboard | Registration, participation and submission insights |
| 📋 Attendance Management | Individual attendance tracking for each hackathon |
| 🎓 Certificate Generation | Automated PDF certificates for eligible participants |
| 📱 PWA Support | Installable application for desktop and mobile |

---

## 🚀 Platform Modules

### 👨‍💻 Participant Portal

A dedicated workspace for participants to discover opportunities, collaborate with teammates, and showcase their projects.

- Discover and explore available hackathons.
- View event details, rules, eligibility and team size limits.
- Register through a structured four-step registration process.
- Create teams or join existing teams using unique invitation codes.
- Verify registration through a 6-digit email OTP with 60-second validity.
- Manage team members and monitor team validity.
- Submit project details, GitHub repositories, live demos and pitch videos.
- Track application and evaluation status.
- Access judge feedback and evaluation results.
- Manage personal profiles, skills, education and social links.
- Receive announcements and event updates.
- Download verified PDF participation certificates based on eligibility.

### 🛡️ Admin Portal

A centralized management dashboard providing organizers with complete control over hackathon operations.

- Create, update and manage hackathons.
- Monitor registrations, participants and teams.
- Access dashboard metrics and registration analytics.
- Manage users and role-based permissions.
- Invite judges through email-based invitations.
- Approve, reject or remove judges.
- Monitor project submissions by hackathon.
- Review and override evaluation scores and feedback.
- Mark participants Present or Absent for individual hackathons.
- Control certificate eligibility through attendance.
- Publish announcements and manage platform settings.

### ⚖️ Judge Portal

A structured evaluation workspace designed to simplify project assessment.

- Secure email-based invitation and acceptance workflow.
- Automated login credential delivery after invitation acceptance.
- Access assigned hackathon submissions.
- Filter pending and evaluated projects.
- Review project repositories, demos and pitch videos.
- Evaluate projects using a standardized scoring rubric.
- Submit scores and constructive feedback.

#### Evaluation Criteria

| Criteria | Maximum Score |
|---|---:|
| Innovation | 25 |
| UI/UX Design | 25 |
| Technical Architecture | 25 |
| Feasibility | 25 |
| **Total** | **100** |

---

## 🔄 Hackathon Workflow

```mermaid
flowchart TD
    A[Admin Creates Hackathon] --> B[Participant Discovers Event]
    B --> C[Create or Join Team]
    C --> D[Email OTP Verification]
    D --> E[Hackathon Registration]
    E --> F[Project Submission]
    F --> G[Judge Evaluation]
    G --> H[Admin Reviews Results]
    H --> I[Attendance Verification]
    I --> J[Certificate Generation]
```

---

## 📱 Progressive Web Application

HackVerse supports Progressive Web App functionality, providing an app-like experience across supported devices.

- Installable on desktop and mobile.
- Web application manifest.
- Service worker integration.
- Dedicated application icons.
- Responsive and mobile-friendly interface.

---

## 🛠️ Tech Stack

### Frontend

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Redux](https://img.shields.io/badge/Redux_Toolkit-764ABC?style=flat-square&logo=redux&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap-7952B3?style=flat-square&logo=bootstrap&logoColor=white)
![Axios](https://img.shields.io/badge/Axios-5A29E4?style=flat-square&logo=axios&logoColor=white)

- React 19
- Vite
- React Router
- Redux Toolkit
- Axios
- Tailwind CSS
- Bootstrap 5
- Framer Motion
- Lucide Icons
- Chart.js & Recharts
- jsPDF & html2canvas

### Backend

![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express.js-000000?style=flat-square&logo=express&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)
![Passport](https://img.shields.io/badge/Passport.js-34E27A?style=flat-square&logo=passport&logoColor=black)

- Node.js
- Express.js 5
- RESTful APIs
- JSON Web Tokens
- Passport.js
- bcryptjs
- Express Validator
- Helmet
- CORS

### Database

![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Mongoose](https://img.shields.io/badge/Mongoose-880000?style=flat-square&logo=mongoose&logoColor=white)

- MongoDB Atlas
- Mongoose ODM
- MongoDB Memory Server for local development

### Email & Authentication

- Brevo Transactional Email API
- Resend Email API
- Nodemailer
- Gmail SMTP
- Google OAuth 2.0
- GitHub OAuth
- Email OTP Verification

### Deployment & Tools

![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Render-000000?style=flat-square&logo=render&logoColor=white)
![Git](https://img.shields.io/badge/Git-F05032?style=flat-square&logo=git&logoColor=white)
![GitHub](https://img.shields.io/badge/GitHub-181717?style=flat-square&logo=github&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33?style=flat-square&logo=playwright&logoColor=white)

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[Participants] --> D[React Frontend]
    B[Admins] --> D
    C[Judges] --> D

    D -->|REST API| E[Node.js + Express Backend]

    E --> F[JWT Authentication & RBAC]
    E --> G[Business Logic & Controllers]
    E --> H[Passport OAuth]
    E --> I[Email Services]

    G --> J[(MongoDB Atlas)]
    H --> K[Google OAuth]
    H --> L[GitHub OAuth]
    I --> M[Brevo / Resend / SMTP]
```

---

## 🔒 Security & Authentication

HackVerse implements multiple security mechanisms to protect user accounts and application resources.

- JWT-based authentication.
- Role-Based Access Control (RBAC).
- Password hashing using bcryptjs.
- Google and GitHub OAuth integration.
- Time-limited email OTP verification.
- Protected API endpoints.
- Server-side request validation.
- Secure HTTP headers using Helmet.
- CORS configuration.
- Environment-based credential management.

---

## 📂 Project Structure

```text
HackVerse/
│
├── backend/
│   ├── config/           # Database, environment & OAuth configuration
│   ├── controllers/      # Application controllers
│   ├── middleware/       # Authentication, authorization & error handling
│   ├── models/           # MongoDB schemas
│   ├── routes/           # REST API endpoints
│   ├── scripts/          # Admin & sample data seeding
│   ├── services/         # Business logic
│   ├── tests/            # API & end-to-end testing
│   └── utils/            # Mailer, JWT & validation utilities
│
├── frontend/
│   ├── public/
│   │   ├── manifest.webmanifest
│   │   ├── sw.js
│   │   ├── pwa-192.png
│   │   └── pwa-512.png
│   │
│   └── src/
│       ├── components/   # Reusable UI components
│       ├── pages/        # Public & role-based portal pages
│       ├── services/     # API integration
│       └── styles/       # Application styling
│
├── dev.js
├── package.json
└── README.md
```

---

## ⚙️ Getting Started

### Prerequisites

Ensure the following tools are installed:

- Node.js
- npm
- Git
- MongoDB Atlas account or local development fallback
- Email service credentials
- Google and GitHub OAuth credentials (optional)

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd HackVerse
```

### 2. Install Dependencies

```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

### 3. Configure Environment Variables

Create a `.env` file inside the `backend` directory.

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGO_URI=your_mongodb_connection_string

# Authentication
JWT_SECRET=your_secure_jwt_secret
JWT_EXPIRES_IN=7d

# Email Configuration
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
BREVO_API_KEY=

# Client Configuration
CLIENT_URL=http://localhost:5173
CORS_ORIGIN=http://localhost:5173

# Google OAuth
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:5000/api/auth/google/callback

# GitHub OAuth
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GITHUB_CALLBACK_URL=http://localhost:5000/api/auth/github/callback

# Admin Configuration
ADMIN_NAME=Admin
ADMIN_EMAIL=admin@hackathon.com
ADMIN_PASSWORD=your_secure_admin_password
```

Create a `.env` file inside the `frontend` directory.

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

> Never commit `.env` files, API keys, passwords or OAuth secrets to version control.

### 4. Start the Application

```bash
npm run dev
```

| Service | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:5000 |

> In development mode, if the configured MongoDB connection is unavailable, the application can start an embedded MongoDB server and seed sample data.

---

## 🧪 Testing

HackVerse includes API and end-to-end QA test suites to validate application functionality.

### Run Backend API Tests

```bash
node --test backend/tests/qa.api.test.mjs
```

### Create Production Build

```bash
npm run build --prefix frontend
```

---

## 🚀 Deployment

| Component | Hosting Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | MongoDB Atlas |
| Transactional Emails | Brevo / Resend |

For production deployment, configure environment variables securely through the respective hosting dashboards and update OAuth callback URLs to match the deployed backend.

---

## 🎯 Project Highlights

- End-to-end full-stack application architecture.
- Dedicated multi-role dashboards.
- Secure authentication and authorization workflows.
- Automated email-based team registration.
- Structured project submission and evaluation.
- Per-hackathon attendance and certificate eligibility.
- Cloud-based deployment and email integration.
- Installable Progressive Web Application.
- Modular and maintainable codebase.

---

## 👩‍💻 Developer

<div align="center">

### Milly Jain

**Full Stack Developer | Software Engineer | AI Enthusiast**

Passionate about building scalable, user-centric applications and solving real-world problems through technology.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0077B5?style=for-the-badge&logo=linkedin&logoColor=white)](https://linkedin.com/in/milly-jain/)
[![Portfolio](https://img.shields.io/badge/HackVerse-Live_Project-7C3AED?style=for-the-badge&logo=vercel&logoColor=white)](https://hack-verse-zeta.vercel.app/)

</div>

---

<div align="center">

### ⭐ If you find this project useful, consider giving it a star!

**Built with passion, innovation, and code.**

⚡ **HackVerse — Where Ideas Meet Innovation.**

</div>
