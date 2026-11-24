# ATS Quick Start Guide

**Last Updated**: 2026-11-14

---

## 🚀 Getting Started (First Time Setup)

### Prerequisites
- Node.js 18+ installed
- Docker Desktop installed (for database)
- pnpm installed globally (`npm install -g pnpm`)

---

## Step-by-Step Setup

### 1. Start Database with Docker

```bash
# From project root (D:\ratnesh\projects\ATS)
docker-compose up -d

# Verify containers are running
docker ps
```

You should see:
- `ats_postgres` - PostgreSQL database
- `ats_redis` - Redis (for job queues)

### 2. Set Up Backend

```bash
# Navigate to backend
cd backend

# Environment is already configured (.env file exists)
# Generate Prisma client (already done, but just in case)
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Seed the database with test data
npm run db:seed

# Start backend server
npm run dev
```

Backend should start at: **http://localhost:3000**

### 3. Verify Backend is Running

Open in browser: **http://localhost:3000/api**

You should see the Swagger documentation with all API endpoints.

### 4. Start Frontend

```bash
# Open a new terminal
# From project root
cd frontend

# Start frontend dev server
npm run dev
```

Frontend should start at: **http://localhost:5173**

---

## 🧪 Test the APIs

### Using Swagger UI (Recommended)

1. Go to: **http://localhost:3000/api**
2. Expand any endpoint
3. Click "Try it out"
4. Fill in parameters
5. Click "Execute"

### Test Sequence:

1. **Login** (POST `/api/auth/login`)
   ```json
   {
     "email": "admin@example.com",
     "password": "Admin@123"
   }
   ```
   Copy the `accessToken` from response

2. **Authorize** in Swagger
   - Click "Authorize" button at top
   - Enter: `Bearer YOUR_ACCESS_TOKEN`
   - Click "Authorize"

3. **Create a Job Position** (POST `/api/job-positions`)
   ```json
   {
     "title": "Senior Software Engineer",
     "department": "Engineering",
     "location": "Remote",
     "type": "Full-time",
     "description": "We are looking for an experienced software engineer...",
     "requirements": "5+ years of experience with Node.js and React",
     "status": "ACTIVE",
     "openings": 2
   }
   ```

4. **List Job Positions** (GET `/api/job-positions`)
   - Should see your created job

5. **Get Active Jobs (Public)** (GET `/api/job-positions/active`)
   - No auth required
   - Should return all ACTIVE jobs

6. **Submit Application** (POST `/api/applications`)
   - No auth required
   - Use form-data (multipart)
   - Upload a test PDF/DOC file as resume

---

## 📊 Default Test Users (from seed)

After running `npm run db:seed`, these users are available:

### Admin User
- **Email**: admin@example.com
- **Password**: Admin@123
- **Role**: ADMIN
- **Access**: Full system access

### Recruiter User
- **Email**: recruiter@example.com
- **Password**: Recruiter@123
- **Role**: RECRUITER
- **Access**: Manage jobs and applications

### Interviewer User
- **Email**: interviewer@example.com
- **Password**: Interviewer@123
- **Role**: INTERVIEWER
- **Access**: View applications and provide feedback

---

## 📁 Project Structure

```
ATS/
├── backend/                 # NestJS API
│   ├── prisma/
│   │   ├── schema.prisma   # Database schema
│   │   ├── migrations/     # Database migrations
│   │   └── seed.ts         # Test data seeder
│   ├── src/
│   │   ├── auth/           # Authentication module
│   │   ├── job-positions/  # Job positions module
│   │   ├── applications/   # Applications module
│   │   └── prisma/         # Prisma service
│   ├── uploads/            # Uploaded resumes
│   │   └── resumes/
│   └── .env               # Environment variables
│
├── frontend/               # React + Vite app
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── components/    # Reusable components
│   │   ├── contexts/      # React contexts (Auth)
│   │   ├── layouts/       # Layout components
│   │   └── lib/          # Utilities and API client
│   └── .env              # Frontend environment
│
├── docs/                   # Documentation
│   ├── ROADMAP.md
│   ├── PHASE_2_PROGRESS.md
│   └── PHASE_2_REMAINING.md
│
└── docker-compose.yml     # Database containers
```

---

## 🔍 Troubleshooting

### Issue: "JwtStrategy requires a secret or key"
✅ **Fixed**: `.env` file created with JWT secrets

### Issue: Database connection error
**Solution**: Start Docker containers
```bash
docker-compose up -d
```

### Issue: "Cannot find module '@prisma/client'"
**Solution**: Generate Prisma client
```bash
cd backend
npx prisma generate
```

### Issue: Port already in use
**Solution**: Change port in `.env`
```bash
# Backend
PORT=3001

# Frontend (vite.config.ts)
server: { port: 5174 }
```

### Issue: CORS error in frontend
**Solution**: Check `CORS_ORIGINS` in backend `.env`
```bash
CORS_ORIGINS="http://localhost:5173"
```

---

## 🗃️ Database Commands

```bash
# View database in Prisma Studio
npm run db:studio

# Create a new migration
npx prisma migrate dev --name description_of_change

# Reset database (WARNING: Deletes all data)
npx prisma migrate reset

# Re-seed database
npm run db:seed
```

---

## 📝 Current Status (2026-11-14)

### ✅ Completed
- [x] Project structure and dependencies
- [x] Database schema design
- [x] Authentication system (JWT)
- [x] Job Positions API (CRUD)
- [x] Applications API (submission, listing)
- [x] File upload system (resumes)
- [x] Role-based authorization
- [x] API documentation (Swagger)
- [x] Docker setup for database
- [x] Environment configuration

### 🚧 In Progress
- [ ] Frontend: Job Positions management UI
- [ ] Frontend: Public application form
- [ ] Frontend: Applications dashboard

### ⏳ Upcoming
- [ ] Interview scheduling (Phase 4)
- [ ] Email notifications (Phase 6)
- [ ] Analytics dashboard (Phase 7)

---

## 🎯 Next Steps

1. **Verify backend is working**:
   - Start Docker containers
   - Run migrations
   - Seed database
   - Test APIs in Swagger

2. **Start frontend development**:
   - Job Positions management pages
   - Public application form
   - Applications dashboard

3. **Test end-to-end flow**:
   - Create a job position (as recruiter)
   - Submit an application (public)
   - View and manage application (as recruiter)

---

## 📚 Useful Links

- **Backend API**: http://localhost:3000
- **API Documentation**: http://localhost:3000/api
- **Frontend**: http://localhost:5173
- **Prisma Studio**: http://localhost:5555 (after running `npm run db:studio`)

---

## 💡 Tips

1. Keep both backend and frontend terminals open
2. Use Swagger UI for API testing before building frontend
3. Check browser console for frontend errors
4. Check backend terminal for API errors
5. Use Prisma Studio to inspect database records

---

## 🆘 Need Help?

- Check `/docs/PHASE_2_REMAINING.md` for detailed task list
- Check `/docs/ROADMAP.md` for overall project plan
- Prisma docs: https://www.prisma.io/docs
- NestJS docs: https://docs.nestjs.com
- React Query docs: https://tanstack.com/query

---

**Ready to start!** Run the commands above and you'll have the backend up and running in minutes.
