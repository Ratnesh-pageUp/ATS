# Frontend README

## Setup

### Prerequisites
- Node.js 18+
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

3. Update `.env`:
```
VITE_API_URL=http://localhost:3000/api
```

### Development

Start development server:
```bash
pnpm dev
```

The app will be available at `http://localhost:5173`

### Build

Build for production:
```bash
pnpm build
```

Preview production build:
```bash
pnpm preview
```

## Project Structure

```
src/
├── components/        # Reusable components
│   ├── ui/           # UI components (shadcn/ui)
│   ├── ProtectedRoute.tsx
│   └── PublicRoute.tsx
├── contexts/         # React contexts
│   └── AuthContext.tsx
├── layouts/          # Layout components
│   ├── DashboardLayout.tsx
│   └── PublicLayout.tsx
├── lib/              # Utilities
│   ├── api.ts       # Axios instance
│   └── utils.ts     # Helper functions
├── pages/            # Page components
│   ├── auth/
│   ├── dashboard/
│   ├── applications/
│   ├── interviews/
│   ├── jobs/
│   ├── email-templates/
│   ├── users/
│   ├── settings/
│   └── public/
├── types/            # TypeScript types
├── App.tsx           # Root component
└── main.tsx          # Application entry
```

## Features

### Current (Phase 1)

- Authentication (Login/Logout)
- JWT token management with refresh
- Role-based access control
- Protected routes
- Dashboard layout with sidebar navigation
- Responsive design

### Coming Soon

- Phase 2: Job positions, Application submission
- Phase 3: Application management
- Phase 4: Interview scheduling
- Phase 5: Interview feedback
- Phase 6: Email notifications

## Technologies

- React 18 - UI library
- TypeScript - Type safety
- Vite - Build tool
- Tailwind CSS - Styling
- shadcn/ui - UI components
- React Router - Routing
- TanStack Query - Server state
- React Hook Form - Forms
- Zod - Validation
- Axios - HTTP client

## Authentication

The app uses JWT-based authentication:

1. Login returns access token (15min) and refresh token (7d)
2. Access token stored in localStorage
3. Auto-refresh when access token expires
4. Redirect to login on auth failure

## Available Routes

### Public
- `/login` - Login page
- `/apply` - Application portal (coming in Phase 2)

### Protected (requires authentication)
- `/dashboard` - Dashboard overview
- `/applications` - Application management
- `/interviews` - Interview management
- `/jobs` - Job positions
- `/email-templates` - Email templates
- `/users` - User management
- `/settings` - Settings
