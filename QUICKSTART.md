# 🚀 ATS Recruitment System — Quickstart & System Guide

This guide is designed so that anyone reopening this project after weeks or months can understand the entire system in 5 minutes, run it with zero friction, and verify every single feature end-to-end.

---

## 📌 Project Summary & Architecture

A modern **full-stack Applicant Tracking System (ATS)** built with a monorepo workspace.

| Component | Technology | Default Port / URL |
| :--- | :--- | :--- |
| **Frontend** | React 18, Vite, TypeScript, Tailwind CSS, TanStack Query v5, Lucide Icons | `http://localhost:5173` |
| **Backend** | NestJS 10, TypeScript, Prisma ORM, Passport JWT, Multer file upload | `http://localhost:3000/api` |
| **API Docs (Swagger)** | OpenAPI / Swagger UI | `http://localhost:3000/api/docs` |
| **Database** | PostgreSQL (`ats_dev` database on localhost:5432) | `postgresql://...` |
| **Storage** | Local disk storage for resumes | `backend/uploads/resumes/` |
| **Emails** | Resend API (or safe built-in simulation mode if no API key is provided) | In-app Email History |

---

## ⚡ 1. Starting the Application (2-Minute Setup)

### Step 1: Ensure PostgreSQL is running
Ensure your local PostgreSQL service is active:
```powershell
# Check Windows service
Get-Service -Name postgresql*
# Or verify via psql
psql -U postgres -d ats_dev
```

### Step 2: Environment configuration
Ensure `backend/.env` exists with your local PostgreSQL password:
```env
# Database
DATABASE_URL="postgresql://postgres:Admin@123@localhost:5432/ats_dev?schema=public"

# JWT Secrets
JWT_SECRET="ats-jwt-secret-key-2026-development-change-in-production"
JWT_REFRESH_SECRET="ats-jwt-refresh-secret-key-2026-development-change-in-production"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Server
PORT="3000"
API_PREFIX="api"
CORS_ORIGINS="http://localhost:5173"
UPLOAD_DIR="./uploads/resumes"

# Optional Email Service (Leave empty to use safe built-in Simulation Mode)
RESEND_API_KEY=""
EMAIL_FROM="recruitment@yourcompany.com"
EMAIL_FROM_NAME="Your Company Recruitment"
COMPANY_NAME="Acme Corp"
```

And ensure `frontend/.env` contains:
```env
VITE_API_URL=http://localhost:3000/api
VITE_APP_NAME=ATS Recruitment
```

### Step 3: Database migrations & seed (if setting up fresh)
```bash
# From root directory:
pnpm db:migrate
pnpm db:seed
```

### Step 4: Run both frontend and backend
From the root workspace directory:
```bash
pnpm dev
```
*(Alternatively, run `npm run dev` in `backend` and `npm run dev` in `frontend` in separate terminals).*

---

## 🔑 2. Seeded Test Accounts

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@company.com` | `Admin@123` | Full access (Positions, Templates, Staff, Candidates, Interviews) |
| **Recruiter** | `recruiter@company.com` | `Recruiter@123` | Candidates, Notes, Status audit, Interviews, Templates |
| **Interviewer** | `interviewer@company.com` | `Interviewer@123` | View assigned interviews, Submit feedback & ratings |

---

## 🧭 3. Feature Map & How Everything Works

### 📊 A. Executive Dashboard (`/`)
- **Key Metrics**: Application totals, 7-day velocity, active positions, upcoming interviews, average days to hire.
- **Pipeline Stages**: Visual progress meters across `NEW` ➔ `SCREENING` ➔ `INTERVIEW_SCHEDULED` ➔ `HIRED` / `SELECTED`.
- **Top Job Openings**: Ranked by candidate application volume.
- **Interview Metrics**: Completed session counts and 4-pillar average feedback star ratings.
- **Recent Activity Feed**: Real-time audit trail of all candidate actions with clickable links to their profiles.

### 💼 B. Job Positions Management (`/jobs`)
- **Create Positions**: Add title, department, job type (Full-time, Remote, etc.), description, requirements, and openings.
- **Public Apply Links**: Click **Copy Apply Link** next to any active role (`http://localhost:5173/apply?position=<id>`) to share with candidates.
- **Status Controls**: Switch jobs between `ACTIVE`, `DRAFT`, and `CLOSED`.

### 🌐 C. Public Candidate Application Portal (`/apply`)
- **No Login Required**: Candidates browse active job openings or open a shared job link.
- **Resume Upload**: Accepts PDF, DOC, and DOCX files up to 5MB (stored securely in `backend/uploads/resumes/`).
- **Instant Confirmation**: Generates a unique tracking reference (e.g. `APP-M1X...`).
- **Auto-Notifications**: Dispatches an automatic `APPLICATION_RECEIVED` confirmation email to the candidate.

### 👥 D. Candidate Review & Management (`/applications`)
- **Filter & Search**: Instant search by candidate name, email, phone number, or reference ID.
- **Candidate Detail View (`/applications/:id`)**:
  - Download/preview uploaded resume.
  - View contact details and portfolio links.
  - **Internal Reviewer Notes**: Post collaborative notes (stored with author name and timestamp).
  - **Status Management**: Move candidate between stages (`NEW`, `SCREENING`, `INTERVIEW_SCHEDULED`, `HIRED`, `REJECTED`, etc.) with mandatory or optional audit reasons.
  - **Activity Timeline**: Complete chronological history of every status update, note, interview, and feedback submission.

### 📅 E. Interview Scheduling (`/interviews`)
- **Schedule from Dashboard or Candidate Profile**: Pick candidate, interview round (`Screening`, `Technical Round 1`, `System Design`, `HR`), date, and time.
- **Multi-Interviewer Assignment**: Select staff members to conduct the panel.
- **Online vs. In-Person**: Supports Google Meet / Zoom links or office room locations.
- **Calendar Tabs**: Switch between **Upcoming**, **Today**, **Completed**, and **All** interviews.
- **Auto-status**: Scheduling automatically updates candidate status to `INTERVIEW_SCHEDULED` and logs the event on their timeline.

### ⭐ F. Interview Evaluations & Feedback
- **Feedback Button**: Reviewers rate candidates on 4 distinct pillars (1 to 5 stars):
  1. *Technical Skills*
  2. *Communication*
  3. *Problem Solving*
  4. *Overall Score*
- **Hiring Recommendations**: Select from `Strong Hire`, `Hire`, `Hold`, or `No Hire`.
- **Qualitative Notes**: Add key strengths, areas for improvement, and overall remarks.
- **Reschedule Modal**: Adjust date/time, meeting URL, and reason without losing history.
- **Feedback Summary**: Displayed directly on candidate profiles and interview lists with star badges (e.g. `★ 4.5 / 5.0`).

### ✉️ G. Email Notification System (`/email-templates`)
- **Template Management**: Create and customize notification templates for:
  - `APPLICATION_RECEIVED`
  - `INTERVIEW_INVITATION`
  - `INTERVIEW_RESCHEDULED`
  - `INTERVIEW_CANCELLED`
  - `APPLICATION_REJECTED`
- **Dynamic Placeholders**: Insert tags like `{{candidateName}}`, `{{jobTitle}}`, `{{interviewDate}}`, `{{meetingLink}}`, and `{{referenceNumber}}`.
- **Live Preview**: Preview rendered templates with realistic sample data before saving.
- **Test Send Modal**: Send a test email to any inbox to verify layout and variables.
- **Email Delivery Logs**: Review every sent or simulated email with recipient list, subject, status (`SENT` / `FAILED`), and timestamp.
- **Resend Setup**:
  - If `RESEND_API_KEY` is provided in `backend/.env`, emails are sent through Resend.
  - If omitted, the system runs in safe **Simulation Mode** (prints to console and records in Email History without failing).

---

## 🧪 4. Complete Verification Walkthrough (5-Minute Test)

Follow these steps to confirm all systems are working properly:

1. **Log in**: Navigate to `http://localhost:5173` and log in as `admin@company.com` / `Admin@123`.
2. **Check Dashboard**: Confirm KPI cards load with numbers, pipeline stages display, and recent activity appears.
3. **Verify Jobs**:
   - Go to `/jobs`.
   - Click **Create Position**, add a test role (e.g. `Senior React Engineer`), and click **Save**.
   - Click **Copy Apply Link**.
4. **Submit an Application**:
   - Open a new incognito window (or log out) and open the copied link (or visit `/apply`).
   - Fill in candidate info (e.g. `Alex Candidate`, `alex@example.com`), upload a PDF file, and submit.
   - Note down the generated reference number (e.g. `APP-...`).
5. **Review Candidate**:
   - Log back into `admin@company.com`.
   - Go to `/applications` and find `Alex Candidate`.
   - Open the profile. Download the resume to verify file storage.
   - Add an internal note: `"Strong GitHub portfolio"`.
6. **Schedule an Interview**:
   - Click **Schedule Interview** directly on the candidate profile.
   - Choose round `Technical Round 1`, pick tomorrow's date, and check `Admin User`. Click **Schedule**.
   - Notice the candidate's status automatically updates to `INTERVIEW_SCHEDULED`.
7. **Submit Interview Feedback**:
   - Go to `/interviews`.
   - Click **Feedback** on the newly scheduled interview.
   - Rate `Technical: 5`, `Communication: 4`, `Problem Solving: 5`, `Overall: 5`, choose `Strong Hire`, and submit.
   - Confirm the star rating badge `★ 5.0 / 5.0` appears.
8. **Check Email History**:
   - Go to `/email-templates` and click the **Email History** tab.
   - Confirm confirmation and invitation email logs are recorded with status `SENT`.

---

## 🛠️ 5. Common Troubleshooting & FAQs

### Q: "JwtStrategy requires a secret or key"
- **Cause**: Backend started without a `.env` file containing `JWT_SECRET`.
- **Fix**: Ensure `backend/.env` exists and contains `JWT_SECRET="any-secret-string"`.

### Q: Database connection fails / "Can't reach database server"
- **Cause**: Local PostgreSQL service is stopped or credentials in `DATABASE_URL` are incorrect.
- **Fix**: Check that PostgreSQL is running on port 5432 and credentials match `postgresql://postgres:<password>@localhost:5432/ats_dev`.

### Q: Where are uploaded resumes stored?
- Resumes are stored on disk at `backend/uploads/resumes/`. The database stores the metadata, file size, MIME type, and relative path.

### Q: How do I inspect the raw database tables?
- Run `pnpm db:studio` from the root directory. It will open Prisma Studio at `http://localhost:5555` to browse and edit all database records visually.

### Q: How do I enable real emails to candidates?
- Sign up at [Resend.com](https://resend.com), get an API key, add `RESEND_API_KEY="re_..."` and your verified `EMAIL_FROM` address to `backend/.env`, then restart the backend.

---

## 📌 6. Next Planned Features & Architecture Spec
- **User Management, RBAC & Direct Candidate Applications**: See full technical and UX specification in [`docs/RBAC-AND-DIRECT-APPLICATIONS-SPEC.md`](./docs/RBAC-AND-DIRECT-APPLICATIONS-SPEC.md).

