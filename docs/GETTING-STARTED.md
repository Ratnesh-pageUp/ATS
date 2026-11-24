# Getting Started

> 💡 **For a comprehensive verification walkthrough, test credentials, and architecture overview, see the root [QUICKSTART.md](../QUICKSTART.md).**

This guide will help you set up and run the ATS Recruitment Management System locally.

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 18 or higher ([Download](https://nodejs.org/))
- **pnpm** 8 or higher (`npm install -g pnpm`)
- **PostgreSQL** 14 or higher ([Download](https://www.postgresql.org/download/))
- **Redis** 6 or higher ([Download](https://redis.io/download/))
- **Git** ([Download](https://git-scm.com/downloads))

## Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd ATS
```

### 2. Install Dependencies

From the root directory:

```bash
pnpm install
```

This will install dependencies for both backend and frontend.

### 3. Set Up PostgreSQL Database

Create a new PostgreSQL database:

```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE ats_dev;

# Exit
\q
```

### 4. Configure Backend

Navigate to the backend directory and set up environment variables:

```bash
cd backend
cp .env.example .env
```

Edit `.env` and configure your settings:

```env
# Database
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/ats_dev?schema=public"

# JWT Secrets (generate secure secrets for production)
JWT_SECRET="your-secret-key-change-in-production"
JWT_REFRESH_SECRET="your-refresh-secret-key-change-in-production"

# Redis
REDIS_HOST="localhost"
REDIS_PORT="6379"

# Other settings can use defaults for development
```

### 5. Run Database Migrations

```bash
pnpm db:migrate
```

This creates all necessary database tables.

### 6. Seed the Database

```bash
pnpm db:seed
```

This creates test users, job positions, and email templates.

### 7. Configure Frontend

Navigate to the frontend directory:

```bash
cd ../frontend
cp .env.example .env
```

The default settings should work:

```env
VITE_API_URL=http://localhost:3000/api
VITE_APP_NAME=ATS Recruitment
```

### 8. Start Development Servers

From the root directory, run both backend and frontend:

```bash
cd ..
pnpm dev
```

Or run them separately:

**Backend** (from `backend/` directory):
```bash
pnpm dev
```

**Frontend** (from `frontend/` directory):
```bash
pnpm dev
```

### 9. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000/api
- **API Documentation**: http://localhost:3000/api/docs

### 10. Login

Use one of the seeded test accounts:

- **Admin**: 
  - Email: `admin@company.com`
  - Password: `Admin@123`

- **Recruiter**:
  - Email: `recruiter@company.com`
  - Password: `Recruiter@123`

- **Interviewer**:
  - Email: `interviewer@company.com`
  - Password: `Interviewer@123`

## Project Structure

```
ATS/
├── backend/          # NestJS backend application
│   ├── prisma/      # Database schema and migrations
│   ├── src/         # Source code
│   └── package.json
├── frontend/         # React frontend application
│   ├── src/         # Source code
│   └── package.json
├── docs/            # Documentation
└── package.json     # Root package.json (workspace)
```

## Common Commands

### Root Directory

```bash
# Install all dependencies
pnpm install

# Run both backend and frontend
pnpm dev

# Build both projects
pnpm build
```

### Backend Commands

```bash
cd backend

# Development
pnpm dev              # Start dev server
pnpm build            # Build for production
pnpm start:prod       # Run production build

# Database
pnpm db:migrate       # Run migrations
pnpm db:generate      # Generate Prisma client
pnpm db:studio        # Open Prisma Studio
pnpm db:seed          # Seed database

# Testing
pnpm test            # Run tests
pnpm test:watch      # Run tests in watch mode
pnpm test:cov        # Run tests with coverage
```

### Frontend Commands

```bash
cd frontend

# Development
pnpm dev             # Start dev server
pnpm build           # Build for production
pnpm preview         # Preview production build

# Code Quality
pnpm lint            # Run ESLint
```

## Troubleshooting

### Database Connection Issues

If you can't connect to PostgreSQL:

1. Ensure PostgreSQL is running:
   ```bash
   # macOS/Linux
   sudo systemctl status postgresql
   
   # Windows
   # Check Services app for PostgreSQL service
   ```

2. Check your database credentials in `.env`
3. Verify the database exists:
   ```bash
   psql -U postgres -l
   ```

### Port Already in Use

If port 3000 or 5173 is already in use:

1. Find and kill the process using the port:
   ```bash
   # macOS/Linux
   lsof -ti:3000 | xargs kill -9
   
   # Windows
   netstat -ano | findstr :3000
   taskkill /PID <PID> /F
   ```

2. Or change the port in the configuration files

### Redis Connection Issues

Ensure Redis is running:

```bash
# macOS/Linux
redis-cli ping
# Should return: PONG

# Start Redis if not running
redis-server
```

### Module Not Found Errors

Clear node_modules and reinstall:

```bash
# From root directory
rm -rf node_modules backend/node_modules frontend/node_modules
rm pnpm-lock.yaml
pnpm install
```

## Next Steps

1. ✅ Explore the API documentation at http://localhost:3000/api/docs
2. ✅ Familiarize yourself with the dashboard interface
3. ✅ Review the [Roadmap](./ROADMAP.md) for upcoming features
4. ✅ Check [Phase 1 Completion](./PHASE-1-COMPLETE.md) for details on what's implemented
5. ✅ Start building Phase 2 features!

## Additional Resources

- [Backend README](../backend/README.md) - Detailed backend documentation
- [Frontend README](../frontend/README.md) - Detailed frontend documentation
- [Database Schema](../backend/prisma/schema.prisma) - Complete data model
- [API Documentation](http://localhost:3000/api/docs) - Interactive API docs

## Need Help?

- Review the documentation in the `docs/` folder
- Check the existing code for examples
- Refer to the technology documentation:
  - [NestJS](https://docs.nestjs.com/)
  - [Prisma](https://www.prisma.io/docs/)
  - [React](https://react.dev/)
  - [Tailwind CSS](https://tailwindcss.com/docs)

Happy coding! 🚀
