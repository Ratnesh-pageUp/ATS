# Backend README

## Setup

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- pnpm

### Installation

1. Install dependencies:
```bash
pnpm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Update `.env` with your configuration:
- Set `DATABASE_URL` to your PostgreSQL connection string
- Set JWT secrets
- Configure Redis connection
- Set S3/storage credentials
- Configure email provider

4. Run database migrations:
```bash
pnpm db:migrate
```

5. Seed initial data:
```bash
pnpm db:seed
```

### Development

Start development server:
```bash
pnpm dev
```

The API will be available at `http://localhost:3000/api`

Swagger documentation: `http://localhost:3000/api/docs`

### Database Management

- Generate Prisma client: `pnpm db:generate`
- Create migration: `pnpm db:migrate`
- Open Prisma Studio: `pnpm db:studio`
- Run seed: `pnpm db:seed`

### Test Credentials

After seeding, you can login with:

- **Admin**: admin@company.com / Admin@123
- **Recruiter**: recruiter@company.com / Recruiter@123
- **Interviewer**: interviewer@company.com / Interviewer@123

## Project Structure

```
src/
├── auth/              # Authentication module
├── prisma/            # Prisma service
├── app.module.ts      # Root module
└── main.ts            # Application entry

prisma/
├── schema.prisma      # Database schema
└── seed.ts            # Database seeder
```

## API Documentation

Access interactive API docs at `/api/docs` when the server is running.

### Key Endpoints

- `POST /auth/register` - Register new user
- `POST /auth/login` - User login
- `POST /auth/refresh` - Refresh access token
- `POST /auth/logout` - Logout user
- `GET /auth/me` - Get current user

## Security

- Passwords are hashed using bcryptjs (12 rounds)
- JWT tokens for authentication
- Refresh tokens stored in database
- Role-based access control (RBAC)
- Input validation on all endpoints
- Rate limiting enabled

## Technologies

- NestJS - Backend framework
- Prisma - ORM
- PostgreSQL - Database
- JWT - Authentication
- Passport - Auth strategies
- Swagger - API documentation
