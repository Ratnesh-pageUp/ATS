# ATS Recruitment Management System — Project Documentation

Comprehensive architectural specification, data models, feature breakdown, role-based access control (RBAC), API contracts, and development guide for the modern Recruitment Management System / Applicant Tracking System (ATS).

---

## 1. Project Overview & Vision

The **ATS Recruitment Management System** is an enterprise-grade, full-stack recruitment platform engineered to streamline the end-to-end talent acquisition lifecycle. It serves two distinct user groups:
1. **Public Candidates**: Browse active job positions and submit structured job applications with resume attachments via a responsive public careers portal.
2. **Internal Staff (Admins, Recruiters, Interviewers)**: Review applications, download and evaluate resumes, assign reviewers, schedule multi-round interviews with panel participants, submit structured 4-pillar interview feedback, send automated templated emails, track recruiting KPIs on visual dashboards, manage staff user accounts, and directly intake candidates for confidential/unlisted job openings.

### Core Architectural Principles
- **Modular Monolith**: Clean separation of domain modules in NestJS without introducing unnecessary microservice network complexity.
- **Strict Role-Based Access Control (RBAC)**: Enforced at both backend controller/service levels and frontend routing/navigation tiers.
- **Data Scoping**: Interviewers only see interviews and candidate applications explicitly assigned to them.
- **Auditability & Traceability**: Automated activity timeline logging for all candidate status changes, reviewer assignments, interview events, and internal notes.
- **Production-Ready Typing**: Full TypeScript coverage across the backend (NestJS, Prisma) and frontend (React 18, Vite, TanStack Query).

---

## 2. Technology Stack

### Backend
- **Framework**: NestJS 10 (Node.js LTS, TypeScript)
- **Database & ORM**: PostgreSQL with Prisma ORM 5.8
- **Authentication**: Passport.js with JWT Strategy (short-lived access tokens + 7-day refresh tokens)
- **Password Hashing**: `bcryptjs` (salt rounds: 10)
- **Validation**: `class-validator` & `class-transformer` with NestJS global `ValidationPipe` (whitelist + transform)
- **API Documentation**: Swagger / OpenAPI 3.0 at `/api/docs`
- **File Uploads**: `multer` with file validation (PDF, DOC, DOCX up to 5MB) and abstraction for local disk / S3-compatible cloud storage
- **Email Delivery**: Resend SDK integration with templated dynamic placeholder engine and fallback simulation logger
- **Security & Reliability**: `@nestjs/throttler` rate limiting, CORS configuration, centralized exception filters

### Frontend
- **Framework**: React 18 with TypeScript and Vite
- **Styling**: Tailwind CSS 3.4 with custom design tokens
- **UI Components**: Accessible primitives built on Radix UI (`@radix-ui/react-dialog`, `@radix-ui/react-select`, `@radix-ui/react-tabs`, `@radix-ui/react-separator`, `@radix-ui/react-avatar`, `@radix-ui/react-slot`)
- **State & Server Cache**: TanStack React Query v5 (automatic query invalidation, background refetching, optimistic updates)
- **Routing**: React Router DOM v6 with protected layout routes and role guards
- **Notifications**: Sonner toast notification engine
- **Icons**: Lucide React
- **Date Formatting**: `date-fns`

---

## 3. Database Schema & Relational Models (Prisma)

The database is built on PostgreSQL via Prisma ORM (`backend/prisma/schema.prisma`).

### Enums
- **`UserRole`**: `ADMIN`, `RECRUITER`, `INTERVIEWER`
- **`UserStatus`**: `ACTIVE`, `INACTIVE`, `SUSPENDED`
- **`JobPositionStatus`**: `DRAFT`, `ACTIVE`, `CLOSED`
- **`ApplicationStatus`**: `NEW`, `SCREENING`, `SELECTED`, `INTERVIEW_SCHEDULED`, `ON_HOLD`, `REJECTED`, `HIRED`, `WITHDRAWN`
- **`InterviewMode`**: `ONLINE`, `OFFLINE`
- **`InterviewStatus`**: `DRAFT`, `SCHEDULED`, `COMPLETED`, `CANCELLED`, `RESCHEDULED`, `PENDING_FEEDBACK`, `NO_SHOW`
- **`Recommendation`**: `STRONGLY_RECOMMENDED`, `RECOMMENDED`, `HOLD`, `NOT_RECOMMENDED`
- **`NotificationType`**: `APPLICATION_RECEIVED`, `INTERVIEW_INVITATION`, `INTERVIEW_RESCHEDULED`, `INTERVIEW_CANCELLED`, `INTERVIEW_REMINDER`, `APPLICATION_ON_HOLD`, `APPLICATION_REJECTED`, `SELECTION_CONFIRMATION`
- **`EmailStatus`**: `PENDING`, `SENT`, `FAILED`
- **`ActivityType`**: `APPLICATION_SUBMITTED`, `STATUS_CHANGED`, `REVIEWER_ASSIGNED`, `INTERVIEW_SCHEDULED`, `INTERVIEW_RESCHEDULED`, `INTERVIEW_CANCELLED`, `FEEDBACK_SUBMITTED`, `EMAIL_SENT`, `NOTE_ADDED`

### Entity Relationships
```
[User] ───< (author) ─── [ApplicationNote]
[User] ───< (actor) ──── [ApplicationActivity]
[User] ───< (reviewer) ─ [Application]
[User] ───< (creator) ── [Interview]
[User] ───< (partic.) ── [InterviewParticipant] >─── [Interview]
[User] ───< (author) ─── [InterviewFeedback]   >─── [Interview]
[User] ───< (tokens) ─── [RefreshToken]

[JobPosition] ───< [Application]
                     │
                     ├─── 1:1 ─── [Resume]
                     ├─── 1:N ─── [Interview]
                     ├─── 1:N ─── [ApplicationNote]
                     └─── 1:N ─── [ApplicationActivity]

[EmailTemplate] ───< [EmailLog]
```

### Key Models Breakdown
1. **`User`**: Internal staff accounts. Fields: `id`, `email`, `password`, `firstName`, `lastName`, `role`, `status`, `phone`, `avatar`, timestamps.
2. **`RefreshToken`**: Secure token rotation. Fields: `id`, `token`, `userId`, `expiresAt`, `isRevoked`, timestamps.
3. **`JobPosition`**: Job requisition. Fields: `id`, `title`, `department`, `location`, `type`, `description`, `requirements`, `status`, `openings`, `isUnlisted` *(boolean: confidential/unlisted job flag)*, timestamps.
4. **`Application`**: Candidate job application. Fields: `id`, `referenceNumber` (`APP-TIMESTAMP-RANDOM`), `jobPositionId`, `assignedReviewerId`, `candidateName`, `candidateEmail`, `candidatePhone`, `portfolioUrl`, `yearsExperience`, `status`, `submittedAt`, timestamps.
5. **`Resume`**: Candidate resume metadata. Fields: `id`, `applicationId` (unique), `fileName`, `originalName`, `mimeType`, `size`, `storageKey`, `fileUrl`, timestamps.
6. **`Interview`**: Scheduled interview event. Fields: `id`, `applicationId`, `createdById`, `round`, `scheduledAt`, `endTime`, `mode`, `meetingUrl`, `location`, `status`, `notes`, timestamps.
7. **`InterviewParticipant`**: Multi-interviewer assignment. Fields: `id`, `interviewId`, `userId`, `createdAt`.
8. **`InterviewFeedback`**: Structured candidate evaluation. Fields: `id`, `interviewId`, `interviewerId`, `technicalRating` (1-5), `communicationRating` (1-5), `problemSolvingRating` (1-5), `overallRating` (1-5), `strengths`, `areasForImprovement`, `generalNotes`, `recommendation`, timestamps.
9. **`ApplicationNote`**: Internal recruiter notes. Fields: `id`, `applicationId`, `authorId`, `content`, timestamps.
10. **`ApplicationActivity`**: Audit trail. Fields: `id`, `applicationId`, `type`, `description`, `performedById`, `createdAt`.
11. **`EmailTemplate`**: Pre-configured email templates. Fields: `id`, `name`, `type`, `subject`, `body`, `isActive`, `isDefault`, timestamps.
12. **`EmailLog`**: Sent email history. Fields: `id`, `templateId`, `recipientEmail`, `subject`, `body`, `status`, `errorMessage`, `sentAt`.

---

## 4. Role-Based Access Control (RBAC) & Permissions Matrix

| Feature / Resource | ADMIN | RECRUITER | INTERVIEWER |
| :--- | :---: | :---: | :---: |
| **User Management** (Create, edit, reset password, toggle status) | Full Access | No Access | No Access |
| **System Settings & Self Profile** | Full Access | Self Profile Only | Self Profile Only |
| **Job Positions** (Create, update, close public/unlisted jobs) | Full Access | Full Access | Read-Only |
| **Direct Applications** (Add candidate with unlisted/confidential job) | Full Access | Full Access | No Access |
| **All Applications** (Browse entire pipeline, search, filter) | All | All | Assigned candidates only |
| **Assign Reviewers & Change Statuses** | Yes | Yes | No |
| **Schedule / Reschedule / Cancel Interviews** | Yes | Yes | No |
| **Interview Dashboard** | All interviews | All interviews | Assigned interviews only |
| **Submit Interview Feedback** | Yes | Yes | Yes (assigned rounds) |
| **Email Templates & Test Sends** | Full Access | Full Access | No Access |
| **Analytics & Executive Dashboard** | Full Access | Full Access | Scoped view |

### Implementation Mechanics
- **`RolesGuard` & `@Roles(...)`**: Method-level and controller-level security guards in NestJS.
- **Interviewer Data Scoping**:
  - `InterviewsService.findAll(query, currentUser)`: If `role === 'INTERVIEWER'`, injects `where.participants = { some: { userId: currentUserId } }`.
  - `ApplicationsService.findAll(query, currentUser)`: If `role === 'INTERVIEWER'`, injects `where.interviews = { some: { participants: { some: { userId: currentUserId } } } }`.
- **Frontend Role-Based Navigation**:
  - `DashboardLayout.tsx` dynamically filters sidebar items against `user.role`.
  - Route guards redirect unauthorized users from `/users`, `/jobs`, or `/email-templates`.

---

## 5. Direct Applications & Unlisted Jobs (Phase 8 Special Feature)

### The Business Requirement
Recruiters and Admins frequently need to recruit for confidential roles (e.g., executive hires, stealth project roles) or directly input candidate profiles sourced through external agencies, referrals, or headhunting without creating a public job listing that candidates can view on the careers portal.

### Technical Solution
1. **`isUnlisted: Boolean` Flag on `JobPosition`**:
   - Schema field defaults to `false`.
   - Index added on `isUnlisted` for high-performance filtering.
   - Public careers endpoint (`GET /api/job-positions/active`) filters strictly on:
     ```typescript
     where: { status: JobPositionStatus.ACTIVE, isUnlisted: false }
     ```
2. **`POST /api/applications/direct` Endpoint**:
   - Accepts multipart form data with candidate details, resume attachment, and notes.
   - Supports two selection flows:
     - **Option A (Existing Job)**: Link candidate to an existing internal job position.
     - **Option B (Unlisted/Confidential Job)**: Specify `unlistedJobTitle` and `unlistedDepartment`. The backend atomically creates an `ACTIVE` job with `isUnlisted = true` and binds the new application to it.
   - Generates an official reference number, uploads the resume, creates the candidate profile, logs the activity, and creates initial notes.
3. **Frontend UI**:
   - Direct "+ Add Candidate Directly" modal on `/applications`.
   - Accessible only to `ADMIN` and `RECRUITER`.
   - Tabbed selection between "Existing Job" and "Unlisted / Confidential Job" with instant validation.

---

## 6. Implementation Summary by Phase

### ✅ Phase 1: Foundation & Authentication
- Monorepo directory architecture (`backend/`, `frontend/`).
- NestJS application setup, Prisma ORM integration with PostgreSQL.
- Database schema modeling all initial core entities.
- JWT authentication strategy with access tokens (15 mins) and refresh tokens (7 days).
- Initial database seeding script generating test accounts, job postings, and email templates.
- Global exception filter, Swagger API documentation, rate limiting.

### ✅ Phase 2: Job Positions & Public Careers Portal
- Full JobPosition CRUD endpoints with status lifecycle (`DRAFT`, `ACTIVE`, `CLOSED`).
- Public careers page (`/apply`) listing active public positions.
- Candidate application form (`/apply/:jobId`) with client-side and server-side validation.
- Secure Multer resume upload processing (PDF/DOC/DOCX up to 5MB).
- Unique reference number generation (`APP-TIMESTAMP-RANDOM`) and duplicate submission checks.

### ✅ Phase 3: Application Review & Pipeline Management
- Detailed application view (`/applications/:id`) with candidate summary card and resume download.
- Application status progression (`NEW` -> `SCREENING` -> `SELECTED` -> `INTERVIEW_SCHEDULED` -> `HIRED` / `REJECTED` / `ON_HOLD`).
- Reviewer assignment engine with audit history.
- Internal team notes module (`POST/PATCH/DELETE /applications/:id/notes`).
- Chronological activity timeline widget displaying all lifecycle events.

### ✅ Phase 4: Multi-Interviewer Scheduling
- Complete interview management (`/interviews`) supporting multiple interview rounds.
- Multi-interviewer assignment through `InterviewParticipant` join table.
- Online (meeting link) and Offline (physical room/address) interview modes.
- Automatic application status synchronization to `INTERVIEW_SCHEDULED`.
- Tabbed dashboard filters: Upcoming, Today, Completed, All.

### ✅ Phase 5: Structured Interview Feedback & Lifecycle
- Standardized 4-pillar candidate rating matrix (Technical, Communication, Problem Solving, Overall on a 1-5 scale).
- Standard recommendation outcomes: Strong Hire, Hire, Hold, No Hire.
- Granular text feedback for strengths, improvement areas, and general notes.
- Aggregated feedback metrics API calculating composite scores across rounds.
- Reschedule and cancellation workflows with mandatory reason capture and activity logging.

### ✅ Phase 6: Email Notification Engine
- Dynamic email template management (`/email-templates`) with editable subject/body.
- Placeholder substitution engine supporting:
  `{{candidateName}}`, `{{candidateEmail}}`, `{{jobTitle}}`, `{{interviewDate}}`, `{{interviewTime}}`, `{{interviewMode}}`, `{{interviewerName}}`, `{{meetingLink}}`, `{{interviewLocation}}`, `{{companyName}}`.
- Resend email provider integration with safe simulated local logging fallback.
- Test email composer dialog and comprehensive `EmailLog` audit history.

### ✅ Phase 7: Analytics & Executive Dashboard
- Centralized recruitment metrics API (`/api/analytics/*`):
  - 4 KPI cards: Total Applications (with 7-day velocity), Active Job Openings, Upcoming Interviews (next 7 days), Time to Hire / Hire Rate.
  - Visual Application Pipeline stage distribution bar.
  - Top Job Positions ranking.
  - Interview metrics with completion percentages and average feedback score.
  - Cross-candidate Recent Activity stream with direct deep-links.

### ✅ Phase 8: User Management, Granular RBAC & Direct Applications
- **User Management** (`/users`): Admin-only staff CRUD table, role assignment (`ADMIN`, `RECRUITER`, `INTERVIEWER`), password reset dialog, and active/inactive toggle.
- **Self Settings** (`/settings`): Profile update (`firstName`, `lastName`, `phone`) and secure password change with verification.
- **Interviewer Data Scoping**: Interviewers strictly isolated to their own scheduled interviews and associated candidate profiles.
- **Direct Candidate Applications**: Recruiters and Admins can add candidates directly without public postings using confidential/unlisted jobs.

---

## 7. Complete API Reference

### Authentication (`/api/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register initial user account |
| `POST` | `/api/auth/login` | Public | Login with email and password, returns tokens |
| `POST` | `/api/auth/refresh` | Public | Obtain new access token via refresh token |
| `POST` | `/api/auth/logout` | Authenticated | Revoke refresh token and invalidate session |
| `GET` | `/api/auth/me` | Authenticated | Retrieve current user profile and role |
| `PATCH`| `/api/auth/profile` | Authenticated | Update current user's personal details |
| `PATCH`| `/api/auth/change-password` | Authenticated | Change current user's password |

### User Management (`/api/users`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users` | Admin, Recruiter | List staff users (filterable by role, status, search) |
| `GET` | `/api/users/:id` | Admin, Recruiter | Retrieve staff user details by ID |
| `POST` | `/api/users` | Admin Only | Create new staff account with assigned role |
| `PATCH`| `/api/users/:id` | Admin Only | Update staff name, role, phone, or status |
| `PATCH`| `/api/users/:id/password` | Admin Only | Administrative password reset |
| `PATCH`| `/api/users/:id/toggle-status`| Admin Only | Toggle user status between ACTIVE and INACTIVE |
| `DELETE`| `/api/users/:id` | Admin Only | Soft-deactivate user account |

### Job Positions (`/api/job-positions`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/job-positions` | Authenticated | List all job positions with pagination & filters |
| `GET` | `/api/job-positions/active` | Public | List active public positions (`isUnlisted: false`) |
| `GET` | `/api/job-positions/:id` | Authenticated | Get position details with application counts |
| `POST` | `/api/job-positions` | Admin, Recruiter | Create new job position (supports `isUnlisted`) |
| `PATCH`| `/api/job-positions/:id` | Admin, Recruiter | Update job details, requirements, openings |
| `PATCH`| `/api/job-positions/:id/status`| Admin, Recruiter | Update job status (`ACTIVE`, `DRAFT`, `CLOSED`) |
| `DELETE`| `/api/job-positions/:id` | Admin Only | Delete job position |

### Applications (`/api/applications`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/applications` | Public | Submit job application with resume file |
| `POST` | `/api/applications/direct` | Admin, Recruiter | Add candidate directly (supports unlisted jobs) |
| `GET` | `/api/applications` | Authenticated (Scoped)| List applications (Interviewer sees only assigned) |
| `GET` | `/api/applications/statistics` | Admin, Recruiter | Get counts breakdown by application status |
| `GET` | `/api/applications/:id` | Authenticated (Scoped)| Get full candidate application details |
| `PATCH`| `/api/applications/:id/status` | Admin, Recruiter | Update candidate application status with reason |
| `PATCH`| `/api/applications/:id/assign-reviewer` | Admin, Recruiter | Assign staff member as resume reviewer |
| `GET` | `/api/applications/:id/resume-url`| Authenticated (Scoped)| Get download URL for candidate resume |
| `POST` | `/api/applications/:id/notes` | Authenticated | Add internal note to application |
| `GET` | `/api/applications/:id/notes` | Authenticated | Get all notes for an application |
| `PATCH`| `/api/applications/notes/:noteId` | Authenticated | Update an existing note |
| `DELETE`| `/api/applications/notes/:noteId`| Authenticated | Delete a note |

### Interviews (`/api/interviews`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/interviews` | Authenticated (Scoped)| List interviews (Interviewer sees only assigned) |
| `GET` | `/api/interviews/:id` | Authenticated (Scoped)| Get interview details with participants |
| `POST` | `/api/interviews` | Admin, Recruiter | Schedule interview with multi-interviewer panel |
| `PATCH`| `/api/interviews/:id` | Admin, Recruiter | Update interview details or panel |
| `PATCH`| `/api/interviews/:id/status` | Admin, Recruiter | Cancel or update interview status |
| `PATCH`| `/api/interviews/:id/reschedule`| Admin, Recruiter | Reschedule interview date, time, and mode |
| `DELETE`| `/api/interviews/:id` | Admin Only | Delete interview record |
| `POST` | `/api/interviews/:id/feedback` | Authenticated | Submit or update 4-pillar interview evaluation |
| `GET` | `/api/interviews/:id/feedback` | Authenticated | Get all submitted feedback for an interview |
| `GET` | `/api/interviews/:id/feedback/summary`| Authenticated | Get aggregated feedback statistics & averages |

### Email Notifications & Templates (`/api/email-templates`, `/api/emails`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/email-templates` | Admin, Recruiter | List all email templates |
| `GET` | `/api/email-templates/:id` | Admin, Recruiter | Get template details |
| `POST` | `/api/email-templates` | Admin Only | Create a new email template |
| `PATCH`| `/api/email-templates/:id` | Admin Only | Update template subject, body, or active status |
| `POST` | `/api/emails/test` | Admin, Recruiter | Send test email with rendered placeholders |
| `GET` | `/api/emails/history` | Admin, Recruiter | View audit history of all sent email logs |

### Analytics (`/api/analytics`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/analytics/dashboard` | Admin, Recruiter | Main KPI cards, velocity, and time-to-hire |
| `GET` | `/api/analytics/pipeline` | Admin, Recruiter | Stage distribution counts for hiring pipeline |
| `GET` | `/api/analytics/top-positions` | Admin, Recruiter | Top job positions by applicant volume |
| `GET` | `/api/analytics/interviews` | Admin, Recruiter | Completion rate and average feedback score |
| `GET` | `/api/analytics/recent-activity`| Admin, Recruiter | Real-time cross-candidate activity event feed |

---

## 8. Frontend Route Structure

```
App
├── Public Routes (PublicLayout)
│   ├── /apply                    -> Open job openings list
│   ├── /apply/:jobId             -> Candidate application submission form
│   └── /login                    -> Staff authentication login
│
└── Protected Routes (ProtectedRoute -> DashboardLayout)
    ├── /dashboard                -> Executive KPI dashboard & pipeline analytics
    ├── /applications             -> Candidate list, filters, direct candidate intake
    ├── /applications/:id         -> Candidate details, resume, notes, timeline
    ├── /interviews               -> Interview schedule, calendar/list, feedback modals
    ├── /jobs                     -> Job requisitions management (Admin & Recruiter)
    ├── /email-templates          -> Email templates and test composer (Admin & Recruiter)
    ├── /users                    -> Staff user administration (Admin only)
    └── /settings                 -> Profile settings & password management (All staff)
```

---

## 9. Setup, Environment & Running Instructions

### Prerequisites
- Node.js >= 18.0.0
- pnpm >= 8.0.0 (or npm)
- PostgreSQL running locally or in a container

### Environment Configuration

#### Backend: `backend/.env`
```env
PORT=3000
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/ats_dev?schema=public"

JWT_SECRET="super-secret-jwt-key-change-in-production"
JWT_REFRESH_SECRET="super-secret-refresh-key-change-in-production"
JWT_EXPIRES_IN="15m"
JWT_REFRESH_EXPIRES_IN="7d"

# Uploads
UPLOAD_DIR="./uploads"
MAX_FILE_SIZE=5242880 # 5MB

# Email Provider (Optional — falls back to local simulation logging if omitted)
RESEND_API_KEY=""
EMAIL_FROM="recruitment@yourcompany.com"

# Throttling
THROTTLE_TTL=60
THROTTLE_LIMIT=100
```

#### Frontend: `frontend/.env`
```env
VITE_API_URL="http://localhost:3000/api"
```

### Quickstart Commands

```bash
# 1. Install root, backend, and frontend dependencies
pnpm install

# 2. Run database migrations
pnpm db:migrate

# 3. Seed test users, jobs, and email templates
pnpm db:seed

# 4. Start backend and frontend simultaneously in watch mode
pnpm dev
```

### Pre-Seeded Test Accounts
After running `pnpm db:seed`, the following accounts are ready for testing:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `Admin123!` |
| **Recruiter** | `recruiter@example.com` | `Recruiter123!` |
| **Interviewer** | `interviewer@example.com` | `Interviewer123!` |

---

## 10. Verification & Build Status

- **Backend NestJS Build**: `npm run build` in `backend/` passes with 0 compilation errors.
- **Frontend Vite & TypeScript Build**: `npm run build` in `frontend/` passes with 0 compilation errors.
- **Database Schema**: Synced via Prisma with indexes on candidate status, reviewer assignments, interview participation, and unlisted job positions.
