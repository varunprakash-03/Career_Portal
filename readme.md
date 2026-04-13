# Career Mentorship Platform

A web platform for discovering colleges and managing career mentorship in India. Built with Next.js 16, React 19, Tailwind CSS v4, and Prisma (PostgreSQL).

## Features

- **College Directory** — Browse colleges filtered by state, stream, type, fees, and rankings (NIRF, NAAC, etc.)
- **Applicant Management** — Track student applicants with CSV export
- **Admin Dashboard** — Full CRUD interface for managing colleges and applicants
- **India-focused** — Covers 20 states, multiple college types (Engineering, Medical, Law, Management, etc.)

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.2.1 (App Router) |
| UI | React 19.2.4 |
| Styling | Tailwind CSS v4 |
| Language | TypeScript |
| ORM | Prisma |
| Database | PostgreSQL |

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database

### Installation

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env and set DATABASE_URL

# Run database migrations
npx prisma migrate dev

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |

## Project Structure

```
career_mentorship/
├── app/
│   ├── layout.tsx        # Root layout
│   ├── page.tsx          # Home page
│   ├── globals.css       # Global styles
│   └── admin/
│       └── page.jsx      # Admin dashboard
├── prisma/
│   └── schema.prisma     # Database schema
├── prisma.config.ts      # Prisma configuration
└── public/               # Static assets
```

## Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Admin Dashboard

The admin panel is available at `/admin` and provides:

- College listing with search, filters, and pagination
- Add / edit / delete colleges with streams, fees, rankings, amenities, and gallery images
- Applicant tracking with CSV export
- Publish / draft status and featured toggles
