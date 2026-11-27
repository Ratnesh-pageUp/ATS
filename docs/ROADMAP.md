# Development Roadmap

## Overview

This roadmap outlines the phased development approach for the ATS Recruitment Management System.

---

## ✅ Phase 1: Foundation (COMPLETED)

**Goal**: Set up project infrastructure, authentication, and database schema

### Completed Tasks
- [x] Project structure setup (monorepo with backend/frontend)
- [x] Backend: NestJS with TypeScript
- [x] Frontend: React + TypeScript + Vite
- [x] Database: PostgreSQL with Prisma ORM
- [x] Complete database schema design
- [x] User authentication (JWT + refresh tokens)
- [x] Role-based authorization (Admin, Recruiter, Interviewer)
- [x] Protected routes and guards
- [x] Dashboard layout with navigation
- [x] UI component foundation (shadcn/ui)
- [x] Database seeding with test data
- [x] API documentation (Swagger)

**Duration**: Phase 1 completed

---

## 🚧 Phase 2: Job Positions & Application Submission (IN PROGRESS)

**Goal**: Allow candidates to apply and create the application management foundation

### Backend Tasks
- [x] JobPosition CRUD endpoints
  - [x] Create job position
  - [x] List job positions (with filters & pagination)
  - [x] Get job position details
  - [x] Update job position
  - [x] Close/reopen job position (status update)
- [x] File upload setup
  - [x] Multer middleware for file uploads (PDF, DOC, DOCX up to 5MB)
  - [x] File validation (type, size)
  - [x] Secure file storage (local disk storage with S3 adapter structure)
- [x] Application submission endpoint
  - [x] Public endpoint (no auth required)
  - [x] Validate application data (DTO validation)
  - [x] Upload resume to storage
  - [x] Generate reference number (`APP-TIMESTAMP-RANDOM`)
  - [x] Save application to database
  - [x] Initial status: NEW
  - [x] Duplicate submission prevention
- [x] Application listing endpoint
  - [x] Get applications with filters (status, job, reviewer)
  - [x] Pagination & sorting
  - [x] Search functionality
  - [x] Application statistics endpoint
  - [x] Reviewer assignment endpoint
  - [x] Status update endpoint
- [x] Database & seeding
  - [x] Database migrations applied
  - [x] Test users seeded (Admin, Recruiter, Interviewer)
  - [x] Initial job positions & email templates seeded
- [ ] Email service setup
  - [ ] Configure Resend or SES
  - [ ] Email template rendering
  - [ ] Send application confirmation

### Frontend Tasks (COMPLETED)
- [x] UI foundation components
  - [x] Custom Badge component (replacement for removed radix package)
  - [x] Resume FileUpload component
- [x] Job Positions management
  - [x] Job list page (`/jobs`)
  - [x] Create job form modal
  - [x] Copy application link
  - [x] Job status management (Active, Draft, Closed)
- [x] Public application form
  - [x] Public job openings page (`/apply`)
  - [x] Responsive application form layout (`/apply/:jobId`)
  - [x] File upload component with size & mime validation
  - [x] Success confirmation page with reference number
- [x] Applications dashboard
  - [x] Application list table (`/applications`)
  - [x] Filters (status, job)
  - [x] Search bar
  - [x] Pagination controls
  - [x] Status badges
- [x] Application service hooks / API client
  - [x] applicationsApi & jobPositionsApi service layer

**Current Status**: ✅ Complete

---

## ✅ Phase 3: Application Management (COMPLETED)

**Goal**: Full application review and management capabilities

### Backend Tasks
- [x] Application detail endpoint
  - [x] Get application by ID with resume, notes, activities, status history
- [x] Status management
  - [x] Update application status
  - [x] Status history tracking with reason
  - [x] Auto-log activity creation
- [x] Reviewer assignment
  - [x] Assign reviewer to application with activity log
- [x] Notes system
  - [x] Create note endpoint (`POST /applications/:id/notes`)
  - [x] List notes endpoint (`GET /applications/:id/notes`)
  - [x] Update note endpoint (`PATCH /applications/notes/:noteId`)
  - [x] Delete note endpoint (`DELETE /applications/notes/:noteId`)
- [x] Resume download
  - [x] Resume URL endpoint (`GET /applications/:id/resume-url`)
- [x] Activity timeline
  - [x] Auto-log on status changes, reviewer assignments, submission

### Frontend Tasks
- [x] Application detail page (`/applications/:id`)
  - [x] Two-column responsive layout
  - [x] Candidate information card (email, phone, experience, portfolio, submitted date)
  - [x] Resume view/download button
  - [x] Job position summary
- [x] Status management UI
  - [x] Status selector with confirmation/save
  - [x] Optional reason input (e.g. for rejections)
  - [x] Dynamic status badge display
- [x] Notes component
  - [x] Add note form with submit
  - [x] Notes list with author name & timestamp
  - [x] Delete note action
- [x] Activity timeline
  - [x] Chronological event list with actor name & timestamp
  - [x] Status changes and assignment history logs

**Current Status**: ✅ Complete
  - [ ] Activity icons
  - [ ] Formatted timestamps

**Estimated Duration**: 1-2 weeks

---

## ✅ Phase 4: Interview Scheduling (COMPLETED)

**Goal**: Schedule interviews and assign interviewers

### Backend Tasks
- [x] Interview CRUD endpoints
  - [x] Create interview (`POST /interviews`)
  - [x] Update interview (`PATCH /interviews/:id`)
  - [x] Delete interview (`DELETE /interviews/:id`)
  - [x] Get interview details (`GET /interviews/:id`)
  - [x] List interviews with filters (`GET /interviews`)
- [x] Interview participant management
  - [x] Assign one or more interviewers at creation/update
  - [x] Replace participants on update
  - [x] Include participants in interview details & list results
- [x] Interview scheduling
  - [x] Accept date, start time, mode, meeting URL/location, round, and notes
  - [x] Auto-update NEW/SCREENING applications to `INTERVIEW_SCHEDULED`
  - [x] Auto-create application activity log
- [x] Interview dashboard queries
  - [x] Upcoming interviews
  - [x] Today's interviews
  - [x] Completed interviews
  - [x] Filter by interviewer and status support
- [x] Staff user endpoint (`GET /users`) for interviewer assignment

### Frontend Tasks
- [x] Interview scheduling dialog
  - [x] Candidate/application selection
  - [x] Round selection with quick presets
  - [x] Interviewer multi-select
  - [x] Date & time picker
  - [x] Online/offline mode selection
  - [x] Meeting URL or location input
  - [x] Optional interviewer notes
- [x] Interview dashboard (`/interviews`)
  - [x] Tabbed views (Upcoming, Today, Completed, All)
  - [x] Interview table with candidate, role, time, mode, panel, and status
  - [x] Join-meeting link for online interviews
  - [x] Quick complete/cancel actions
- [x] Application-detail integration
  - [x] Schedule Interview action from `/applications/:id`
  - [x] Scheduled interview history on the candidate profile

---

## ✅ Phase 5: Interview Feedback & Management (COMPLETED)

**Goal**: Collect feedback and manage interview lifecycle

### Backend Tasks
- [x] Feedback endpoints
  - [x] Submit / upsert feedback (`POST /interviews/:id/feedback`)
  - [x] Get feedback by interview (`GET /interviews/:id/feedback`)
  - [x] Aggregated feedback summary (`GET /interviews/:id/feedback/summary`)
  - [x] Auto-log `FEEDBACK_SUBMITTED` application activity
  - [x] Auto-update interview status to `COMPLETED` on feedback submission
- [x] Interview cancellation
  - [x] Cancel endpoint (`PATCH /interviews/:id/status` with reason)
  - [x] Cancellation reason logging & `INTERVIEW_CANCELLED` activity
- [x] Interview rescheduling
  - [x] Reschedule endpoint (`PATCH /interviews/:id/reschedule`)
  - [x] Update date, time, meeting URL & location
  - [x] Auto-log `INTERVIEW_RESCHEDULED` application activity
- [x] Feedback aggregation
  - [x] Average rating calculations (Technical, Communication, Problem Solving, Overall)
  - [x] Recommendation counts summary

### Frontend Tasks
- [x] Feedback evaluation form modal
  - [x] Rating dropdowns/inputs (1-5) for Technical, Communication, Problem Solving, and Overall
  - [x] Recommendation selector (Strong Hire, Hire, Hold, No Hire)
  - [x] Strengths, Areas for Improvement, and General Remarks textareas
  - [x] Direct submission from `/interviews` and `/applications/:id`
- [x] Feedback display modal
  - [x] Reviewer cards with timestamps and recommendation badges
  - [x] 4-pillar rating grid breakdown
  - [x] Strengths, improvements, and evaluation notes display
- [x] Interview rescheduling modal
  - [x] New date, start time, reason, and updated meeting link/location
  - [x] Direct rescheduling from table rows
- [x] Evaluation indicators in interview tables
  - [x] Star badge showing average score and review count (e.g. ★ 4.5 / 5.0)
  - [x] Quick link to view feedback summary
- [x] Status actions (Done / Cancel / Reschedule / Feedback)

**Build Verification**: ✅ Both backend and frontend compile with 0 errors

---

## 🚧 Phase 6: Email Notifications (IMPLEMENTED — PROVIDER CONFIGURATION PENDING)

**Goal**: Automated email notifications with template management

### Backend Tasks
- [x] Email template CRUD
  - [x] Create template (`POST /email-templates`)
  - [x] Update template (`PATCH /email-templates/:id`)
  - [x] List templates (`GET /email-templates`)
  - [x] Activate/deactivate through template updates
- [x] Template rendering
  - [x] Placeholder replacement (`{{candidateName}}`, `{{jobTitle}}`, etc.)
  - [x] Dynamic subject and body rendering
- [ ] Email queue setup
  - [ ] BullMQ background worker, retry policy, and dead-letter queue (deferred; current send is immediate)
- [x] Email sending
  - [x] Resend integration (activated when `RESEND_API_KEY` is configured)
  - [x] Plain-text and HTML email body support
  - [ ] Attachments (deferred)
- [x] Email logging
  - [x] Persist all sends / simulations in `EmailLog`
  - [x] Delivery status (`SENT` / `FAILED`) and provider error tracking
- [x] Notification triggers
  - [x] Application received
  - [x] Interview invitation
  - [ ] Interview rescheduled (deferred)
  - [x] Interview cancelled
  - [ ] Application status changed (rejection/selection trigger deferred)

### Frontend Tasks
- [x] Email templates page (`/email-templates`)
  - [x] Template list
  - [x] Create template form (admin)
  - [x] Edit template form
  - [x] Sample-data preview
  - [x] Available placeholders guide
- [x] Test email composer
  - [x] Template test-send dialog and recipient input
  - [x] Subject/body preview
- [x] Email history
  - [x] Sent/simulated email logs
  - [x] Delivery status display

**Provider activation required**: Set `RESEND_API_KEY` and a Resend-verified `EMAIL_FROM` address in `backend/.env`, then restart the backend. Until configured, test sends are safely simulated and still recorded in Email History.

**Build Verification**: ✅ Backend and frontend compile successfully

---

## ✅ Phase 7: Analytics & Enhancements (CORE COMPLETED)

**Goal**: Analytics, reporting, and dashboard polish

### Backend Tasks
- [x] Dashboard analytics (`/api/analytics/dashboard`)
  - [x] Application counts, recent application velocity, status distribution
  - [x] Active and total job positions
  - [x] Upcoming interviews count (next 7 days)
  - [x] Time-to-hire calculation (days between submission and hire)
  - [x] Hiring rate percentage
- [x] Pipeline analytics (`/api/analytics/pipeline`)
  - [x] Stage-by-stage distribution (New, Screening, Interview, Hired, etc.)
- [x] Time-to-hire trend (`/api/analytics/time-to-hire`)
  - [x] Monthly average days to hire
- [x] Interview metrics (`/api/analytics/interviews`)
  - [x] Total vs. completed count, completion rate
  - [x] 4-pillar average feedback ratings (Overall, Technical, Communication, Problem Solving)
- [x] Top positions (`/api/analytics/top-positions`)
  - [x] Most applied job openings
- [x] Recent activity feed (`/api/analytics/recent-activity`)
  - [x] Cross-candidate chronological event log

### Frontend Tasks
- [x] Executive Dashboard (`/`)
  - [x] 4 KPI Cards: Total Applications (+last 7d), Active Positions, Upcoming Interviews, Hiring Rate / Time to Hire
  - [x] Visual Application Pipeline stage distribution with progress meters
  - [x] Top Job Positions ranking
  - [x] Interview Metrics card with completion rate and overall star rating
  - [x] Recent Activity widget with direct links to candidate applications
  - [x] Quick Actions panel (Manage Positions, View Applications, Schedule Interview, Email Templates)

**Build Verification**: ✅ Both backend and frontend compile with 0 errors

---

## ✅ Phase 8: User Management, Granular RBAC & Direct Applications (COMPLETED)

**Goal**: Complete admin user administration, strict role-based access control, settings/profile management, and direct candidate applications with unlisted/confidential jobs.

*Full specification*: see [`docs/RBAC-AND-DIRECT-APPLICATIONS-SPEC.md`](./RBAC-AND-DIRECT-APPLICATIONS-SPEC.md).

### Backend Tasks
- [x] User management API (Admin only)
  - [x] `POST /api/users` — Create staff account with role (`ADMIN`, `RECRUITER`, `INTERVIEWER`)
  - [x] `PATCH /api/users/:id` — Update staff profile, role, and status
  - [x] `PATCH /api/users/:id/password` — Admin reset password
  - [x] `DELETE /api/users/:id` — Soft-deactivate user account
- [x] Self profile & password management
  - [x] `PATCH /api/auth/profile` — Update own name & phone
  - [x] `PATCH /api/auth/change-password` — Change password with current password verification
- [x] Role-based data scoping
  - [x] Restrict `INTERVIEWER` role in `InterviewsService` to only assigned interviews
  - [x] Restrict `INTERVIEWER` candidate viewing to assigned interview candidates only
- [x] Direct candidate applications & unlisted jobs
  - [x] Add `isUnlisted` boolean flag to `JobPosition` schema
  - [x] Exclude `isUnlisted: true` positions from public `/apply` careers page
  - [x] `POST /api/applications/direct` endpoint to create candidate application without a public job posting

### Frontend Tasks
- [x] Role-based navigation & route protection
  - [x] Filter sidebar navigation based on `user.role` (Admin vs. Recruiter vs. Interviewer)
  - [x] Protect `/users`, `/jobs`, and `/email-templates` from unauthorized roles
- [x] User management page (`/users`)
  - [x] Staff list table with role & status filters
  - [x] "Add Staff Member" modal
  - [x] "Edit Role & Status" modal
  - [x] "Reset Password" modal
- [x] Settings page (`/settings`)
  - [x] "My Profile" tab with personal details and password change form
  - [x] "Company Settings" tab for Admins
- [x] Direct application feature (`/applications`)
  - [x] "+ Add Candidate Directly" button on Applications page
  - [x] Modal supporting candidate info, resume upload, and unlisted/confidential job creation
  - [x] Direct interview scheduling for unlisted candidates

**Build Verification**: ✅ Both backend (`nest build`) and frontend (`tsc && vite build`) compile with 0 errors

---

## Future Enhancements (Post-MVP)

- [ ] Candidate self-service portal
- [ ] Calendar integrations (Google, Outlook)
- [ ] Video interview integration
- [ ] AI-powered resume screening
- [ ] Advanced analytics dashboard
- [ ] Custom workflow builder
- [ ] Multi-language support
- [ ] Mobile app
- [ ] API rate limiting per user
- [ ] Webhook support
- [ ] GDPR compliance tools
- [ ] Advanced reporting engine

---

## Total Estimated Timeline

- **Phase 1**: ✅ Complete
- **Phase 2-6**: 8-10 weeks
- **Phase 7**: 2-3 weeks
- **Total MVP**: ~10-13 weeks

## Development Principles

1. ✅ Build incrementally, ship features phase by phase
2. ✅ Test each phase before moving forward
3. ✅ Maintain clean, documented code
4. ✅ Focus on UX and performance
5. ✅ Security and data protection first
6. ✅ Scalable architecture from the start
