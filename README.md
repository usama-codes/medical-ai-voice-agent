# MediAssist

MediAssist is an AI-powered medical voice agent built with Next.js. It helps users start guided voice consultations with specialist medical agents, capture conversation history, and generate structured consultation reports.

## Features

- Voice-based medical consultations powered by Vapi
- AI-driven specialist selection based on user symptoms
- Clerk authentication and protected dashboard access
- Session history and consultation tracking
- Automated medical report generation using OpenAI
- Responsive UI with a medical-themed design system
- Database persistence with Drizzle ORM and Neon/Postgres

## Tech Stack

- **Framework:** Next.js 15, React 19, TypeScript
- **Styling:** Tailwind CSS, shadcn/ui, Radix UI
- **Auth:** Clerk
- **Voice AI:** Vapi
- **LLM:** OpenAI
- **Database:** Drizzle ORM + Neon/Postgres
- **Utilities:** Axios, Sonner, Moment, Lucide Icons

## How It Works

1. A user signs in and starts a new consultation.
2. The app suggests an appropriate doctor/medical specialist based on the user's notes.
3. A voice conversation begins through Vapi.
4. The transcript is saved and used to generate a structured medical report.
5. The report is stored with the session and can be viewed later from the dashboard.

## Project Structure

- `app/` — Next.js app router pages, API routes, and routes
- `components/` — shared UI components
- `config/` — database and OpenAI configuration
- `drizzle/` — database schema and migrations
- `lib/` — utility helpers
- `public/` — static assets

## Environment Variables

Create a `.env.local` file and configure the required values for:

- Clerk
- Vapi
- OpenAI
- Database connection

Example:

```bash
NEXT_PUBLIC_VAPI_API_KEY=
NEXT_PUBLIC_VAPI_ASSISTANT_ID=
OPENAI_API_KEY=
DATABASE_URL=
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
```

## Getting Started

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
npm run start
```

## Notes

- The project includes dashboard flows for consultation history and report viewing.
- A premium/pro user experience is supported for some consultation limits.
- The app is currently configured with a medical-focused UI and accessibility improvements.
