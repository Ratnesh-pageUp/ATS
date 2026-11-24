# Project: Recruitment Management System (ATS)

## 1. Project Overview

Build a modern Applicant Tracking System (ATS) using React, TypeScript, NestJS, PostgreSQL and Prisma.

The system will allow candidates to submit job applications through a public application portal. Internal users will manage applications, review resumes, assign interviewers, schedule interviews, collect interview feedback, manage candidate statuses and communicate with candidates through email.

The system must support multiple users with different roles and permissions.

## 2. Technology Stack

### Frontend
- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- React Router
- TanStack Query
- React Hook Form
- Zod

### Backend
- NestJS
- TypeScript
- REST API
- Prisma ORM
- PostgreSQL
- JWT authentication with refresh tokens

### Infrastructure
- S3-compatible object storage for resumes.
- Resend or Amazon SES for transactional emails.
- Redis and BullMQ for background jobs and email processing.

Use a modular monolith architecture. Do not introduce microservices.

## 3. User Roles

Implement three initial roles:

### Admin
- Full system access.
- Manage users.
- Manage job positions.
- Manage email templates.
- View and manage all applications.
- Assign interviewers.
- Schedule, reschedule and cancel interviews.
- Manage application statuses.
- View dashboards and reports.

### Recruiter
- View and manage applications.
- Download resumes.
- Add notes.
- Assign interviewers.
- Schedule, reschedule and cancel interviews.
- Review interview feedback.
- Change application statuses.
- Send candidate emails.
- View recruitment dashboards.

### Interviewer
- View only assigned interviews and applications.
- View candidate information and download resumes.
- Add interview notes.
- Submit structured interview feedback.
- View their upcoming and completed interviews.

Enforce all permissions on the backend, not just in the frontend.

## 4. Application Management

Candidates should be able to submit applications through a public Apply page.

Application fields:

- Full name (required).
- Email (required).
- Phone number (required).
- Portfolio URL (optional).
- Years of experience (required).
- Job position (required).
- Resume attachment (required).

After submission:

1. Validate the application.
2. Upload the resume to private object storage.
3. Save the application in PostgreSQL.
4. Assign the initial status New.
5. Generate an application reference number.
6. Send an application confirmation email.
7. Make the application visible in the internal dashboard.

Prevent accidental duplicate submissions where appropriate.

## 5. Application Statuses

Implement the following statuses:

- New
- Screening
- Selected
- Interview Scheduled
- On Hold
- Rejected
- Hired
- Withdrawn

Allow authorized users to update application statuses.

Maintain status history, including the previous status, new status, user and timestamp.

## 6. Application Dashboard

Create a professional application management dashboard.

Features:

- List all applications.
- Default filter: New.
- Search by candidate name, email and phone.
- Filter by job position.
- Filter by application status.
- Filter by experience.
- Filter by application date.
- Pagination and sorting.

Suggested columns:

- Candidate.
- Job position.
- Experience.
- Applied date.
- Assigned reviewer.
- Application status.
- Actions.

Provide saved views or tabs for common application statuses.

## 7. Application Details

Create an application details screen with:

### Candidate Information
Display all submitted candidate information.

### Resume
- Display original filename.
- Display file type and size.
- Download resume.
- Optional PDF preview.

### Reviewer Assignment
Allow recruiters to assign an internal user as the resume reviewer.

### Notes
Allow authorized users to add internal notes to an application.

Notes must contain the author and creation timestamp.

### Interview History
Display all interviews associated with the application.

### Activity Timeline
Display application events, including:

- Application submitted.
- Reviewer assigned.
- Status changed.
- Interview scheduled.
- Interview rescheduled.
- Interview cancelled.
- Email sent.

## 8. Interview Management

An application can have multiple interviews.

Create a separate Interview entity.

Interview fields:

- Application ID.
- Interview round.
- Interview date and time.
- Interview end time.
- Interview mode (Online / Offline).
- Meeting URL (for online interviews).
- Location (for offline interviews).
- Interview status.
- Created by.
- Interview participants.

Support multiple interviewers per interview through a separate InterviewParticipant entity.

### Interview Scheduling

Allow recruiters to:

1. Select an application.
2. Select interview round.
3. Assign one or more interviewers.
4. Select date.
5. Select start and end time.
6. Select interview mode.
7. Enter meeting URL or physical location.
8. Select an email template.
9. Review and edit the email.
10. Configure To, CC and BCC.
11. Save the interview and send the invitation.

Provide Save as Draft and Schedule & Send Invitation actions.

Once scheduled, display the interview in the Interviews dashboard and update the application status to Interview Scheduled.

Use proper transaction handling and reliable email retry mechanisms.

### Interview Statuses

- Draft
- Scheduled
- Completed
- Cancelled
- Rescheduled
- Pending Feedback
- No Show

Application status and interview status must remain independent.

### Interview Cancellation

Allow Admin and Recruiter to cancel an interview.

Cancellation workflow:

1. Request cancellation reason.
2. Ask for confirmation.
3. Update interview status to Cancelled.
4. Notify candidate.
5. Notify assigned interviewers.
6. Save the cancellation event in activity history.

Cancelling an interview must not automatically reject the application.

### Interview Rescheduling

Allow authorized users to update the date and time.

Preserve previous scheduling information in history and notify all relevant participants.

## 9. Interview Dashboard

Create a dedicated Interviews dashboard.

Provide views:

- Upcoming.
- Today.
- Completed.
- Cancelled.
- Pending Feedback.

Display:

- Candidate.
- Job position.
- Interview date.
- Interview time.
- Interviewer.
- Interview mode.
- Interview status.
- Application status.

Include list and calendar views.

Interviewers should only see their assigned interviews.

## 10. Interview Feedback

Create a dedicated interview feedback feature.

Feedback fields:

- Technical skills rating (1–5).
- Communication rating (1–5).
- Problem-solving rating (1–5).
- Overall rating (1–5).
- Strengths.
- Areas of improvement.
- General feedback.
- Recommendation.

Recommendation options:

- Strongly Recommended.
- Recommended.
- Hold.
- Not Recommended.

Feedback must be associated with a particular interview and interviewer.

Do not mix interview feedback with general application notes.

## 11. Email Template Management

Create an Email Templates module.

Initial templates:

- Application Received.
- Interview Invitation.
- Interview Rescheduled.
- Interview Cancelled.
- Interview Reminder.
- Application On Hold.
- Application Rejected.
- Selection Confirmation.

Template fields:

- Name.
- Notification type.
- Subject.
- Body.
- Active status.
- Default status.

Support dynamic placeholders:

- {{candidateName}}
- {{candidateEmail}}
- {{jobTitle}}
- {{interviewDate}}
- {{interviewTime}}
- {{interviewMode}}
- {{interviewerName}}
- {{meetingLink}}
- {{interviewLocation}}
- {{companyName}}

When scheduling or cancelling an interview:

- Load the appropriate email template.
- Replace available placeholders.
- Allow editing the email subject and body.
- Allow editing To, CC and BCC.
- Provide an email preview.
- Send using the configured email provider.

Save a snapshot of the final email content in EmailLog.

Implement email delivery status tracking and retries.

## 12. Database Entities

Implement the following initial entities:

- User
- JobPosition
- Application
- Resume
- Interview
- InterviewParticipant
- InterviewFeedback
- ApplicationNote
- EmailTemplate
- EmailLog
- ApplicationActivity

Use proper foreign keys, indexes, timestamps and relational constraints.

Important relationships:

- One JobPosition has many Applications.
- One Application has one primary Resume.
- One Application has many Interviews.
- One Interview has many InterviewParticipants.
- One Interview has many InterviewFeedback records.
- One Application has many ApplicationNotes.
- One Application has many Activity records.
- One EmailTemplate can be used by many EmailLogs.

Design the schema to support future multiple interview rounds and additional recruitment stages.

## 13. Frontend Design Guidelines

Build a clean, modern and professional recruitment dashboard.

Use:
- Sidebar navigation.
- Top navigation bar.
- Dashboard KPI cards.
- Data tables.
- Status badges.
- Dialogs and side panels.
- Responsive layouts.
- Consistent spacing and typography.
- Loading, empty and error states.
- Confirmation dialogs for destructive actions.

Main navigation:

1. Dashboard
2. Applications
3. Interviews
4. Job Positions
5. Email Templates
6. Users
7. Settings

Public navigation should be separate from the authenticated dashboard.

Application details should use a two-column layout, with candidate information and activity on the main side and application actions in a sidebar.

Interview scheduling should use a dialog or side panel with an email preview.

## 14. Security Requirements

- Hash passwords securely.
- Implement JWT authentication.
- Implement role-based authorization.
- Validate all API inputs.
- Validate uploaded file types and sizes.
- Store resumes privately.
- Use authenticated resume download endpoints or short-lived signed URLs.
- Protect candidate personal information.
- Prevent unauthorized access to applications.
- Maintain audit history.
- Implement rate limiting on public application endpoints.
- Implement appropriate data retention policies.

## 15. Architecture and Code Quality

- Use feature-based frontend organization.
- Use NestJS modules for business domains.
- Keep controllers thin and business logic in services.
- Use DTOs and validation.
- Use Prisma migrations.
- Use environment variables for secrets and configuration.
- Implement centralized error handling.
- Use consistent API response conventions.
- Generate Swagger documentation.
- Write unit tests for business logic.
- Write integration tests for critical APIs.
- Use proper loading and error handling on the frontend.

## 16. Development Approach

Develop the system incrementally.

Phase 1: Project setup, database, authentication and roles.

Phase 2: Job positions, public application submission, resume upload and application dashboard.

Phase 3: Application details, status management, reviewer assignment, notes and activity history.

Phase 4: Interview scheduling, interviewer assignment and interview dashboard.

Phase 5: Interview feedback, cancellation and rescheduling.

Phase 6: Email template management and email notifications.

Phase 7: Analytics, reporting and enhancements.

Do not implement all features in a single step.

Before implementing each phase:

1. Review the existing architecture.
2. Identify the entities and APIs needed.
3. Define the business rules.
4. Implement backend functionality.
5. Implement the frontend.
6. Add validation and error handling.
7. Add relevant tests.
8. Verify integration with existing modules.

## 17. AI Development Instructions

Act as a senior full-stack software architect and developer.

Prioritize maintainability, clear separation of concerns and scalable business logic.

Do not make unnecessary architectural abstractions.

Do not duplicate business logic between frontend and backend.

Do not introduce features that are outside the defined scope without first proposing them.

When a requirement is ambiguous, explain the ambiguity and propose a sensible default before implementation.

Maintain the documentation as the project evolves.

Start by creating the architecture, database schema, project structure and development plan. Do not immediately generate the entire application.

The goal is a production-ready, maintainable recruitment management system, not just a collection of UI screens.


My final recommendations
There are three decisions I would make before starting implementation:
1. Add Job Positions from day one. This prevents having to redesign the Application entity when you start hiring for multiple roles.
2. Separate Application and Interview entities. This is probably the most important architectural decision. One application can have multiple interviews, and cancelling one interview must not destroy the application's recruitment progress.
3. Build Email Templates as an independent module. This makes future communication workflows much easier to extend.
Recommended MVP scope
If I were building this, I would initially implement only:
- Public Apply page.
- Admin, Recruiter and Interviewer roles.
- Application dashboard.
- Application details and resume download.
- Application status management.
- Reviewer assignment.
- Interview scheduling.
- Interview dashboard.
- Interview feedback.
- Email templates and notifications.
- Interview cancellation.
Leave calendar integration, automated reminders, advanced analytics and candidate self-service tracking for later.

One additional suggestion: Start with the database schema and business rules before generating UI components. AI coding tools are much more effective when they understand the relationships and workflows before writing code.

i want a solid foundation without overengineering the first version.