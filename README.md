# MediAssist

A free AI health assistant. Talk or type through your symptoms with an AI "specialist" and get a
written summary to take to a real doctor.

**Live:** https://medical-ai-voice-agent-sable.vercel.app

> MediAssist is an educational project. It is not a medical device or a doctor, and it does not
> diagnose or treat anything.

## What it does

- Voice conversations using the browser's speech recognition and speech synthesis, with typing as a fallback
- Ten specialist styles, suggested from your description
- A structured summary at the end of each consultation, which you can print or delete
- Urgent warning signs are answered with advice to get emergency help
- Daily limits per user so it stays within free tiers

## It costs nothing to run

| Part | Service |
|---|---|
| Voice | Web Speech API, built into the browser |
| AI | OpenRouter free models only (paid model names are ignored) |
| Sign-in | Clerk free tier |
| Database | Neon free tier |
| Hosting | Vercel Hobby (non-commercial use) |

OpenRouter limits how many free requests an account can make each day, so under heavy use the app
asks people to try again later rather than falling back to a paid model. Free models may log or train
on what they receive; the app tells users this.

## Run it

```bash
npm ci
cp .env.example .env.local   # fill in the values
npx drizzle-kit push         # first time only: creates the tables
npm run dev
```

## Checks

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

## Built with

Next.js 15, React 19, TypeScript, Tailwind CSS, Clerk, Drizzle ORM, Neon Postgres.
