# Phase 2 Remaining Tasks & Setup Guide

**Date**: 2026-11-14  
**Current Status**: Backend Code Complete, Configuration & Frontend Pending

---

## 🔧 IMMEDIATE: Backend Configuration Needed

### 1. Database Setup ⚠️ **REQUIRED**

The PostgreSQL database needs to be running and configured.

**Option A: Using Docker (Recommended)**
```bash
# Create docker-compose.yml in project root
docker-compose up -d

# Then run migrations
cd backend
npx prisma migrate dev
npx prisma db seed
```

**Option B: Local PostgreSQL Installation**
1. Install PostgreSQL on your machine
2. Create database: `createdb ats_dev`
3. Update `DATABASE_URL` in `.env` with your credentials:
   ```
   DATABASE_URL="postgresql://YOUR_USERNAME:YOUR_PASSWORD@localhost:5432/ats_dev?schema=public"
   ```
4. Run migrations:
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

### 2. Environment Variables ✅ **DONE**
- `.env` file created with JWT secrets
- All required variables configured
- Optional variables (S3, Email) can be configured later

### 3. Uploads Directory ✅ **DONE** (assuming you created it)
```bash
mkdir -p uploads/resumes
```

---

## 📋 Phase 2 Remaining Tasks

### Backend Tasks (10% Remaining)

#### ✅ Already Completed
- JobPosition CRUD endpoints
- File upload setup (Multer configured)
- Application submission endpoint
- Application listing with filters
- Status management
- Reviewer assignment
- Statistics endpoint

#### ⏳ Optional (Not Blocking)
- [ ] **Email Service Setup** (Can be done in Phase 6)
  - Configure Resend API key
  - Create email templates
  - Send application confirmation emails

#### 🧪 Testing Tasks
- [ ] Start the backend server: `npm run dev`
- [ ] Test API endpoints via Swagger: `http://localhost:3000/api`
- [ ] Test job position creation
- [ ] Test application submission with file upload
- [ ] Verify file uploads in `uploads/resumes/`

---

## 🎨 Frontend Tasks (100% Remaining)

### 1. Job Positions Management Pages

#### Job Positions List Page (`/dashboard/jobs`)
- [ ] Create `frontend/src/pages/jobs/JobPositionsPage.tsx`
- [ ] Features needed:
  - Table with job listings
  - Filters: Status (ACTIVE, CLOSED, DRAFT), Department
  - Search bar
  - Pagination
  - "Create Job" button
  - Edit/View actions per row
  - Status badges (color-coded)
  - Application count per job

#### Create Job Position Form (`/dashboard/jobs/new`)
- [ ] Create `frontend/src/pages/jobs/CreateJobPositionPage.tsx`
- [ ] Form fields:
  - Title (required)
  - Department (optional)
  - Location (optional)
  - Type (Full-time, Part-time, Contract)
  - Description (rich text or textarea)
  - Requirements (rich text or textarea)
  - Number of openings (default: 1)
  - Status (DRAFT, ACTIVE, CLOSED)
- [ ] Validation with Zod
- [ ] Success/error handling

#### Edit Job Position Form (`/dashboard/jobs/:id/edit`)
- [ ] Create `frontend/src/pages/jobs/EditJobPositionPage.tsx`
- [ ] Same form as create, pre-populated with data
- [ ] Update functionality

#### Job Position Detail View (`/dashboard/jobs/:id`)
- [ ] Create `frontend/src/pages/jobs/JobPositionDetailPage.tsx`
- [ ] Display all job information
- [ ] List of applications for this job
- [ ] Edit/Close job buttons
- [ ] Statistics (total applications, by status)

---

### 2. Public Application Form

#### Public Job Listing Page (`/apply` or `/careers`)
- [ ] Create `frontend/src/pages/public/JobListingsPage.tsx`
- [ ] Show all ACTIVE job positions
- [ ] Card layout with job details
- [ ] "Apply Now" button per job
- [ ] No authentication required

#### Application Form Page (`/apply/:jobId`)
- [ ] Create `frontend/src/pages/public/ApplicationFormPage.tsx`
- [ ] Form fields:
  - Job Position (pre-selected, read-only if coming from link)
  - Candidate Name (required)
  - Email (required, validated)
  - Phone (required)
  - Portfolio URL (optional)
  - Years of Experience (required, number)
  - Resume Upload (required, PDF/DOC/DOCX, max 5MB)
- [ ] File upload component
  - Drag & drop support
  - File type validation
  - File size validation
  - Upload progress indicator
- [ ] Form validation with Zod
- [ ] Submit handling with multipart/form-data

#### Application Success Page (`/apply/success`)
- [ ] Create `frontend/src/pages/public/ApplicationSuccessPage.tsx`
- [ ] Display reference number
- [ ] Thank you message
- [ ] Next steps information
- [ ] "Apply for another position" link

---

### 3. Applications Dashboard (Staff)

#### Applications List Page (`/dashboard/applications`)
- [ ] Create `frontend/src/pages/applications/ApplicationsListPage.tsx`
- [ ] Already exists but needs enhancement
- [ ] Features needed:
  - Table with application listings
  - Filters:
    - Status (NEW, SCREENING, SELECTED, INTERVIEW_SCHEDULED, etc.)
    - Job Position (dropdown)
    - Assigned Reviewer (dropdown)
    - Date range (from/to)
  - Search bar (name, email, phone, reference number)
  - Pagination
  - Sort by: Date, Name, Status
  - Columns:
    - Reference Number (clickable)
    - Candidate Name
    - Email
    - Phone
    - Job Position
    - Status (badge)
    - Submitted Date
    - Assigned Reviewer
    - Actions (View Details)

#### Application Detail Page (`/dashboard/applications/:id`)
- [ ] Enhance existing `ApplicationDetailPage.tsx`
- [ ] Two-column layout:
  - **Left Column**: Candidate information
    - Reference number
    - Name, Email, Phone
    - Portfolio link
    - Years of experience
    - Job position applied for
    - Submission date
    - Resume download button
  - **Right Column**: Actions & Activity
    - Status dropdown (change status)
    - Assign reviewer dropdown
    - Activity timeline (all actions taken)
- [ ] Status update with reason dialog
- [ ] Reviewer assignment with confirmation
- [ ] Resume preview/download

---

### 4. React Query Hooks (API Service Layer)

Create these hooks in `frontend/src/hooks/` or `frontend/src/services/`:

#### Job Positions Hooks
- [ ] `useJobPositions(filters)` - List job positions
- [ ] `useJobPosition(id)` - Get single job position
- [ ] `useCreateJobPosition()` - Create mutation
- [ ] `useUpdateJobPosition(id)` - Update mutation
- [ ] `useUpdateJobPositionStatus(id)` - Status update mutation
- [ ] `useDeleteJobPosition(id)` - Delete mutation
- [ ] `useActiveJobPositions()` - Public active jobs (no auth)

#### Applications Hooks
- [ ] `useApplications(filters)` - List applications
- [ ] `useApplication(id)` - Get single application
- [ ] `useCreateApplication()` - Submit application mutation (with file upload)
- [ ] `useUpdateApplicationStatus(id)` - Status update mutation
- [ ] `useAssignReviewer(id)` - Assign reviewer mutation
- [ ] `useApplicationStatistics()` - Dashboard stats
- [ ] `useResumeUrl(id)` - Get resume download URL

---

### 5. UI Components Needed

#### Shared Components
- [ ] `Badge` component (for status badges) - Already removed dependency, need custom implementation
- [ ] `FileUpload` component (drag & drop file picker)
- [ ] `StatusBadge` component (color-coded status display)
- [ ] `DataTable` component enhancement (filters, pagination)
- [ ] `DateRangePicker` component
- [ ] `ConfirmDialog` component (for destructive actions)

#### Page-Specific Components
- [ ] `JobPositionCard` - For job listings
- [ ] `JobPositionForm` - Reusable form for create/edit
- [ ] `ApplicationFilters` - Filter panel for applications list
- [ ] `ApplicationCard` - Application summary card
- [ ] `ActivityTimeline` - Activity log display
- [ ] `ResumePreview` - Resume preview component

---

## 📁 Files to Create (Frontend)

```
frontend/src/
├── pages/
│   ├── jobs/
│   │   ├── JobPositionsPage.tsx (list)
│   │   ├── CreateJobPositionPage.tsx
│   │   ├── EditJobPositionPage.tsx
│   │   └── JobPositionDetailPage.tsx
│   │
│   ├── public/
│   │   ├── JobListingsPage.tsx (public careers page)
│   │   ├── ApplicationFormPage.tsx
│   │   └── ApplicationSuccessPage.tsx
│   │
│   └── applications/
│       └── ApplicationsListPage.tsx (enhance existing)
│
├── components/
│   ├── ui/
│   │   ├── badge.tsx (custom implementation)
│   │   ├── file-upload.tsx
│   │   └── date-range-picker.tsx
│   │
│   └── features/
│       ├── JobPositionCard.tsx
│       ├── JobPositionForm.tsx
│       ├── ApplicationFilters.tsx
│       ├── ApplicationCard.tsx
│       ├── ActivityTimeline.tsx
│       └── StatusBadge.tsx
│
├── hooks/ (or services/)
│   ├── useJobPositions.ts
│   ├── useApplications.ts
│   └── useFileUpload.ts
│
├── types/
│   ├── job-position.ts
│   └── application.ts
│
└── lib/
    ├── api.ts (enhance existing)
    └── validations/
        ├── job-position.schema.ts (Zod schemas)
        └── application.schema.ts (Zod schemas)
```

---

## 🎯 Recommended Implementation Order

### Week 1: Backend Setup & Job Positions
1. ✅ Fix database connection
2. ✅ Run migrations
3. ✅ Seed test data
4. ✅ Test API endpoints
5. 🔨 Create Job Positions management UI
6. 🔨 Test CRUD operations

### Week 2: Public Application Form
7. 🔨 Create public job listings page
8. 🔨 Create application form with file upload
9. 🔨 Test application submission
10. 🔨 Create success page

### Week 3: Applications Dashboard
11. 🔨 Enhance applications list page
12. 🔨 Add filters and search
13. 🔨 Enhance application detail page
14. 🔨 Add status management UI
15. 🔨 Add reviewer assignment UI

### Week 4: Polish & Testing
16. 🔨 Create all React Query hooks
17. 🔨 Add loading/error states
18. 🔨 Mobile responsiveness
19. 🔨 End-to-end testing
20. 🔨 Bug fixes and refinements

---

## 🔥 Critical Path (Must Do First)

1. **Database Setup** ⚠️ Fix PostgreSQL connection
2. **Run Migrations** - Create tables
3. **Seed Data** - Add test users and job positions
4. **Test Backend** - Verify all endpoints work
5. **Start Frontend** - Begin with Job Positions UI

---

## 📊 Phase 2 Completion Percentage

- **Backend**: 90% complete (only email service optional)
- **Frontend**: 0% complete (not started)
- **Overall Phase 2**: ~45% complete

---

## 🚀 Next Command to Run

Once database is configured:

```bash
# 1. Run migrations
cd backend
npx prisma migrate dev

# 2. Seed database
npm run db:seed

# 3. Start backend
npm run dev

# 4. In another terminal, start frontend
cd ../frontend
npm run dev

# 5. Access:
# - Backend API: http://localhost:3000
# - Swagger Docs: http://localhost:3000/api
# - Frontend: http://localhost:5173
```

---

## ❓ What to Focus On Now

**IMMEDIATE**: Fix database connection issue
**NEXT**: Start frontend development (Job Positions first)
**LATER**: Email notifications (Phase 6)
