# I.R.I.S. — Interview Readiness & Intelligence System

**Analyze. Adapt. Advance.**

I.R.I.S. is the product identity of the Interview Question Journal repository. The interface takes visual inspiration from J.A.R.V.I.S. and uses original optical iris and HUD graphics.

- **Command Center** shows preparation progress, topic distribution, answer statistics, and questions by company. Progress measures the share of questions with a recorded answer.
- **Company Missions** organizes companies, target roles, and interview dates.
- **Question Vault** stores, searches, and filters interview questions and operator responses.
- **I.R.I.S. Intelligence** generates and saves Markdown reports via the existing Supabase Edge Function, `swift-action`.

## Local development

Requires Node.js and npm. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in `.env.local` for the project's Supabase instance. The Gemini key belongs in the existing Edge Function's server-side configuration.

```sh
npm ci
npm run dev
npm run lint
npm run build
```

The frontend uses React, Vite, Recharts, React Markdown, and remark-gfm. Supabase provides authentication and PostgreSQL access. Account verification and password recovery use the current site's origin, which must be allowed by the Supabase project.

[Production site](https://iris-intertrap.vercel.app/)
