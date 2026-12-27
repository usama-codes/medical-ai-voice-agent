# MediAssist

A free AI health assistant. Talk or type through your symptoms with an AI "specialist" and get a
written summary to take to a real doctor.

**Live:** https://medical-ai-voice-agent-sable.vercel.app

> MediAssist is an educational project. It is not a medical device or a doctor, and it does not
> diagnose or treat anything.

## What it does

- Voice conversations (Whisper transcription, browser speech synthesis), with typing as a fallback
- Ten specialist styles, suggested from your description
- A structured summary at the end of each consultation, which you can print or delete
- Urgent warning signs are answered with advice to get emergency help
- Daily limits per user so it stays within free tiers

## It costs nothing to run

| Part | Service |
|---|---|
| Voice in | Whisper on Groq free tier |
| Voice out | Speech synthesis built into the browser |
| AI | Groq free tier first, then OpenRouter free models |
| Sign-in | Clerk free tier |
| Database | Neon free tier |
| Hosting | Vercel Hobby (non-commercial use) |

Both services limit how many free requests an account can make each day, and free models can be slow.
Under heavy use the app asks people to try again later. It never needs a paid plan: keep the Groq
account on the free tier. Free services may log what they receive; the app tells users this.
Without `GROQ_API_KEY`, text chat still works through OpenRouter and the microphone is hidden.

## Problems and ideas

If something doesn't work, or you have an idea, [open an issue](https://github.com/usama-codes/medical-ai-voice-agent/issues/new/choose).
There's a short form for each, also linked from the footer of every page.

- [Report a problem](https://github.com/usama-codes/medical-ai-voice-agent/issues/new?template=bug_report.yml)
- [Suggest an idea](https://github.com/usama-codes/medical-ai-voice-agent/issues/new?template=suggestion.yml)
- Anything that could expose someone's data: [report it privately](https://github.com/usama-codes/medical-ai-voice-agent/security/advisories/new)

Issues are public, so leave out your symptoms and anything personal.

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
