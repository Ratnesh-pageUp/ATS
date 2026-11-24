# 📘 Specification: User Management, RBAC, Settings & Direct Unlisted Applications

This document details the functional and technical architecture for **Role-Based Access Control (RBAC)**, **User & Settings Management**, and **Direct Candidate Applications with Unlisted Jobs**.

---

## 📑 Table of Contents
1. [Executive Summary & Objectives](#1-executive-summary--objectives)
2. [Role-Based Access Control (RBAC) Architecture](#2-role-based-access-control-rbac-architecture)
   - [Role Definitions & Capabilities](#role-definitions--capabilities)
   - [Resource & Route Permission Matrix](#resource--route-permission-matrix)
   - [Data Scoping Rules (Interviewer View)](#data-scoping-rules-interviewer-view)
3. [User & Settings Management](#3-user--settings-management)
   - [User Management System (`/users`)](#user-management-system-users)
   - [Settings & Personal Profile System (`/settings`)](#settings--personal-profile-system-settings)
4. [Direct Candidate Applications & Unlisted Job Architecture](#4-direct-candidate-applications--unlisted-job-architecture)
   - [Problem Statement](#problem-statement)
   - [Database Schema Changes](#database-schema-changes)
   - [Public Portal Isolation](#public-portal-isolation)
   - [Direct Candidate Entry Workflow](#direct-candidate-entry-workflow)
   - [Ad-Hoc Interview Scheduling Workflow](#ad-hoc-interview-scheduling-workflow)
5. [Backend API Specifications](#5-backend-api-specifications)
6. [Frontend UI/UX Specifications](#6-frontend-uiux-specifications)
7. [Verification & Acceptance Criteria](#7-verification--acceptance-criteria)

---

## 1. Executive Summary & Objectives

### Current State
- Every authenticated user currently has access to all pages and API endpoints.
- All candidate applications must be tied to a publicly listed `JobPosition`.
- Interview scheduling requires an existing application linked to a public job posting.
- `/users` and `/settings` are empty placeholders.

### Target State
1. **Granular RBAC**: Three clear roles (**ADMIN**, **RECRUITER**, **INTERVIEWER**), each with distinct views, navigation items, and backend authorization guards.
2. **User Administration**: Admins can invite/create team members, assign roles, toggle statuses (`ACTIVE`, `INACTIVE`, `SUSPENDED`), and reset passwords.
3. **Settings**: Users can manage their personal profiles and passwords; Admins can manage company recruitment settings.
4. **Direct / Private Applications**: Recruiters can add candidates directly without requiring a public job posting, with optional confidential/unlisted job titles, and schedule interviews immediately.

---

## 2. Role-Based Access Control (RBAC) Architecture

### Role Definitions & Capabilities

#### 1. `ADMIN` (System Administrator & Head of Talent)
- **Scope**: Full platform ownership and configuration.
- **Capabilities**:
  - Full access to all Job Positions (public and unlisted).
  - Full access to all Candidate Applications, notes, and activity logs.
  - Full access to schedule, modify, and delete any Interview.
  - Exclusive access to **User Management** (`/users`): create staff, assign roles, deactivate accounts, reset passwords.
  - Exclusive access to **Email Template Configuration** (create/edit system templates).
  - Exclusive access to **Company System Settings** (branding, default notification emails).

#### 2. `RECRUITER` (Talent Acquisition Specialist / Hiring Manager)
- **Scope**: Day-to-day candidate sourcing, screening, and interview coordination.
- **Capabilities**:
  - View executive recruitment dashboard and analytics.
  - Create and manage Job Positions (public openings and unlisted roles).
  - View all Candidate Applications, update stages, add internal notes, and download resumes.
  - Manually add candidates via **Direct Application** without a public job posting.
  - Schedule and coordinate interviews across all interviewers and rounds.
  - View all submitted evaluation feedback.
  - View email templates and delivery history; send test emails.
  - Manage their own profile and password.
  - ❌ **Cannot** access User Management or Company System Settings.

#### 3. `INTERVIEWER` (Engineering / Department Team Member)
- **Scope**: Candidate evaluation and interview conduction.
- **Capabilities**:
  - View personal upcoming and completed interviews where they are assigned as an interviewer.
  - View candidate summary and resume for their assigned interview sessions.
  - Submit 4-pillar interview feedback and hiring recommendations.
  - Reschedule or complete assigned interviews.
  - Manage their own profile and password.
  - ❌ **Cannot** view other interviewers' unrelated candidate applications.
  - ❌ **Cannot** create or edit job positions.
  - ❌ **Cannot** edit email templates or access user management.

---

### Resource & Route Permission Matrix

| Resource / Endpoint | Method | Route | ADMIN | RECRUITER | INTERVIEWER |
| :--- | :---: | :--- | :---: | :---: | :---: |
| **Auth / Profile** | GET | `/api/auth/me` | ✅ | ✅ | ✅ |
| | PATCH | `/api/auth/profile` | ✅ | ✅ | ✅ |
| | PATCH | `/api/auth/change-password` | ✅ | ✅ | ✅ |
| **Users** | GET | `/api/users` | ✅ | ✅ (list only) | ❌ |
| | POST | `/api/users` | ✅ | ❌ | ❌ |
| | PATCH | `/api/users/:id` | ✅ | ❌ | ❌ |
| | PATCH | `/api/users/:id/password` | ✅ | ❌ | ❌ |
| | DELETE | `/api/users/:id` | ✅ | ❌ | ❌ |
| **Job Positions** | GET | `/api/job-positions` | ✅ All | ✅ All | ❌ |
| | POST/PATCH/DELETE | `/api/job-positions/*` | ✅ | ✅ | ❌ |
| **Applications** | GET | `/api/applications` | ✅ All | ✅ All | ⚠️ Assigned only |
| | POST (Public) | `/api/applications` | Public | Public | Public |
| | POST (Direct) | `/api/applications/direct` | ✅ | ✅ | ❌ |
| | GET | `/api/applications/:id` | ✅ | ✅ | ⚠️ Assigned only |
| | PATCH | `/api/applications/:id/status` | ✅ | ✅ | ❌ |
| | POST | `/api/applications/:id/notes` | ✅ | ✅ | ⚠️ Assigned only |
| **Interviews** | GET | `/api/interviews` | ✅ All | ✅ All | ⚠️ Assigned only |
| | POST | `/api/interviews` | ✅ | ✅ | ❌ |
| | PATCH | `/api/interviews/:id/reschedule`| ✅ | ✅ | ⚠️ Assigned only |
| | POST | `/api/interviews/:id/feedback` | ✅ | ✅ | ✅ Assigned only |
| **Email Templates** | GET | `/api/email-templates` | ✅ | ✅ | ❌ |
| | POST/PATCH/DELETE | `/api/email-templates/*` | ✅ | ❌ | ❌ |
| **Analytics** | GET | `/api/analytics/*` | ✅ All | ✅ All | ⚠️ Personal only |

---

### Data Scoping Rules (Interviewer View)

When a user with role `INTERVIEWER` makes a request:
1. **`GET /api/interviews`**: Automatically filtered by:
   ```typescript
   where: {
     participants: {
       some: { userId: currentUserId }
     }
   }
   ```
2. **`GET /api/applications/:id`**: Authorized only if:
   - The user is the assigned reviewer, OR
   - The user is a participant in at least one interview for that application.
3. **Frontend Dashboard**:
   - Interviewers see a tailored dashboard highlighting **"My Assigned Interviews"** and **"Pending Feedback Evaluations"** rather than organization-wide hiring rates.

---

## 3. User & Settings Management

### User Management System (`/users`)

#### User Model Fields (`schema.prisma`)
- `id`: Unique identifier (CUID)
- `email`: Work email address (unique)
- `firstName`, `lastName`: Staff name
- `role`: `ADMIN` | `RECRUITER` | `INTERVIEWER`
- `status`: `ACTIVE` | `INACTIVE` | `SUSPENDED`
- `phone`: Contact number (optional)
- `createdAt`, `updatedAt`: Timestamps

#### UI Components
1. **Staff Table**:
   - Columns: User, Email, Phone, Role Badge, Status Badge, Last Active, Actions.
   - Filters: Search by name/email, Role filter, Status filter.
2. **"Add User" Dialog**:
   - First Name, Last Name, Email, Temporary Password.
   - Role dropdown: `Recruiter`, `Interviewer`, `Admin`.
3. **"Edit User" Dialog**:
   - Update personal info, change assigned role, toggle Active/Inactive.
4. **"Reset Password" Dialog**:
   - Admin sets a new temporary password for the user.

---

### Settings & Personal Profile System (`/settings`)

#### Tab 1: My Profile (Available to All Roles)
- View current role and account status badge.
- Edit First Name, Last Name, Phone Number.
- **Change Password Sub-section**:
  - Current Password (validated against database hash).
  - New Password (minimum 8 characters, confirmation check).

#### Tab 2: Company & ATS Preferences (Admin Only)
- Company Name (used in emails and careers headers).
- Company Website URL.
- Default Notification Email (`EMAIL_FROM`).
- Default Interview Mode (`ONLINE` vs. `OFFLINE`).
- Maximum Resume Upload Size limit.

---

## 4. Direct Candidate Applications & Unlisted Job Architecture

### Problem Statement
In real-world hiring:
1. Recruiters frequently source candidates via executive search, agencies, or referrals before an official job listing is published.
2. Some roles are **confidential** (e.g. replacing a senior leader) and must **never** appear on the public careers portal (`/apply`).
3. Recruiters need to create an application and schedule interviews immediately without having to create and publish an open job posting first.

---

### Database Schema Changes

Modify `JobPosition` in `backend/prisma/schema.prisma`:

```prisma
model JobPosition {
  id           String            @id @default(cuid())
  title        String
  department   String?
  location     String?
  type         String?
  description  String?           @db.Text
  requirements String?           @db.Text
  status       JobPositionStatus @default(DRAFT)
  isUnlisted   Boolean           @default(false)  // NEW: Hidden from public careers portal
  openings     Int               @default(1)

  createdAt    DateTime          @default(now())
  updatedAt    DateTime          @updatedAt

  applications Application[]

  @@index([status])
  @@index([isUnlisted])
  @@map("job_positions")
}
```

---

### Public Portal Isolation

To guarantee unlisted jobs never leak to public candidates:
1. **Public API Query (`GET /api/job-positions/public`)**:
   ```typescript
   where: {
     status: JobPositionStatus.ACTIVE,
     isUnlisted: false, // Strictly exclude unlisted roles
   }
   ```
2. **Public Apply Page (`/apply`)**:
   - The job positions dropdown only loads jobs returned by the public query.
   - If a candidate attempts to browse `/apply/<unlisted-job-id>`, the API returns `404 Not Found`.

---

### Direct Candidate Entry Workflow

```
Recruiter opens /applications
           │
           ▼
Click "+ Add Candidate Directly"
           │
           ▼
Modal Form Opens:
  ├── Candidate Name, Email, Phone, Years Experience
  ├── Portfolio / LinkedIn URL (optional)
  ├── Resume File Upload (optional)
  └── Job Position Option:
        ├── (A) Select existing active job
        └── (B) "Create as Unlisted / Confidential Role"
                └── Enter Title: "Confidential VP Engineering"
                    Enter Department: "Executive"
           │
           ▼
Submit "Add Candidate"
           │
           ▼
Backend Processing:
  ├── If (B): Automatically creates JobPosition with { isUnlisted: true, status: 'ACTIVE' }
  ├── Creates Application record with status: 'NEW'
  ├── Stores uploaded resume in /uploads/resumes/
  └── Logs Activity: "Candidate added manually by [Recruiter Name]"
           │
           ▼
Candidate profile created with Reference Number!
Ready for immediate interview scheduling.
```

---

### Ad-Hoc Interview Scheduling Workflow

Once the direct candidate application exists:
1. Recruiter or Admin clicks **"Schedule Interview"** on the candidate's profile.
2. The interview is created for the unlisted job context.
3. Interviewers receive their notifications and see the interview in their dashboard.
4. The candidate and position remain completely private and hidden from the public careers portal.

---

## 5. Backend API Specifications

### New / Updated Endpoints

#### 1. User Management (Admin Only)
- `POST /api/users`
  - Body: `{ email: string, password: string, firstName: string, lastName: string, role: UserRole, phone?: string }`
  - Access: `@Roles(UserRole.ADMIN)`
- `PATCH /api/users/:id`
  - Body: `{ firstName?: string, lastName?: string, role?: UserRole, status?: UserStatus, phone?: string }`
  - Access: `@Roles(UserRole.ADMIN)`
- `PATCH /api/users/:id/password`
  - Body: `{ newPassword: string }`
  - Access: `@Roles(UserRole.ADMIN)`
- `DELETE /api/users/:id`
  - Soft-deactivates user (`status: INACTIVE`).
  - Access: `@Roles(UserRole.ADMIN)`

#### 2. Self Profile & Password (All Authenticated Users)
- `PATCH /api/auth/profile`
  - Body: `{ firstName: string, lastName: string, phone?: string }`
  - Updates currently logged-in user (`req.user.id`).
- `PATCH /api/auth/change-password`
  - Body: `{ currentPassword: string, newPassword: string }`
  - Verifies current password against bcrypt hash, updates to new hashed password.

#### 3. Direct Application (Admin & Recruiter)
- `POST /api/applications/direct`
  - Content-Type: `multipart/form-data`
  - Fields:
    - `candidateName`: string (required)
    - `candidateEmail`: string (required)
    - `candidatePhone`: string (required)
    - `yearsExperience`: number (required)
    - `portfolioUrl`: string (optional)
    - `jobPositionId`: string (optional if creating unlisted role)
    - `unlistedJobTitle`: string (optional if selecting existing job)
    - `unlistedDepartment`: string (optional)
    - `resume`: File (optional, max 5MB PDF/DOCX)
  - Access: `@Roles(UserRole.ADMIN, UserRole.RECRUITER)`

---

## 6. Frontend UI/UX Specifications

### Sidebar Navigation Visibility (`DashboardLayout.tsx`)

| Navigation Item | Admin | Recruiter | Interviewer |
| :--- | :---: | :---: | :---: |
| **Dashboard** | ✅ | ✅ | ✅ (My Dashboard) |
| **Applications** | ✅ | ✅ | ❌ |
| **Interviews** | ✅ | ✅ | ✅ (My Interviews) |
| **Job Positions** | ✅ | ✅ | ❌ |
| **Email Templates** | ✅ | ✅ (View only) | ❌ |
| **Users** | ✅ | ❌ | ❌ |
| **Settings** | ✅ (Profile + Company) | ✅ (Profile) | ✅ (Profile) |

### Page Layouts

#### 1. User Management Page (`/users`)
- Header with **"Add Staff Member"** primary button.
- Clean table with quick filters for `Role` (`All`, `Recruiters`, `Interviewers`, `Admins`) and `Status` (`Active`, `Inactive`).
- Row action dropdown: *Edit Role*, *Reset Password*, *Deactivate*.

#### 2. Settings Page (`/settings`)
- Two-tab layout:
  - **My Profile**: Name, email, phone, and password change card.
  - **Company Settings**: Company name, contact email, website, and recruitment preferences (rendered only for `ADMIN`).

#### 3. Direct Application Modal on `/applications`
- **"+ Add Candidate"** primary button on top right of `/applications`.
- Clean multi-field dialog with segmented control:
  - Option 1: *Assign to existing job position*
  - Option 2: *Create unlisted/confidential position*
- File upload drag-and-drop area for resumes.

---

## 7. Verification & Acceptance Criteria

| ID | Test Scenario | Expected Outcome |
| :---: | :--- | :--- |
| **TC-01** | Admin creates a new `INTERVIEWER` account | User is saved in database with hashed password; appears in `/users` list. |
| **TC-02** | New Interviewer logs into the portal | Sidebar displays only *My Dashboard*, *Interviews*, and *Settings*. Does not see *Users*, *Job Positions*, or *Email Templates*. |
| **TC-03** | Interviewer attempts to access `/api/users` directly | Backend responds with `403 Forbidden`. |
| **TC-04** | User updates profile & changes password in `/settings` | Profile reflects new name; next login succeeds only with new password. |
| **TC-05** | Recruiter adds candidate with an unlisted role *"Executive Search"* | Application is created with reference number; job position is marked `isUnlisted: true`. |
| **TC-06** | Anonymous candidate visits public careers page `/apply` | The unlisted role *"Executive Search"* is **not** visible anywhere in the job listings. |
| **TC-07** | Recruiter schedules interview for direct candidate | Interview is scheduled successfully and visible to assigned interviewers. |
| **TC-08** | Assigned interviewer logs in and views `/interviews` | Can see the direct candidate's interview session and submit 4-pillar feedback. |

---

*Document created and approved for implementation.*
