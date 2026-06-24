# Osaka Direct Work MVP

A bilingual Osaka short-term work matching MVP.

Employers can post jobs, workers can apply, and admins can review jobs and applications before anything becomes public.

## Run Locally

```bash
npm install
npm run dev -- -p 3000
```

Open http://localhost:3000/jobs.

## Pages

- `/jobs`: public job list.
- `/jobs/[id]`: job detail.
- `/jobs/[id]/apply`: worker application form.
- `/employers/post`: employer job posting form.
- `/admin`: admin review dashboard.
- `/login`: login.
- `/register`: worker or employer registration.

## Login

- Workers can register and apply for jobs.
- Employers can register and post jobs.
- Admins can review jobs and applications.
- Local default admin account: `admin@osaka-work.local`
- Local default admin password: `admin123456`

For public launch, set your own `ADMIN_EMAIL` and `ADMIN_PASSWORD` in Vercel.

## Data

Local development uses `data/db.json`.

Public deployment uses Supabase automatically when these environment variables are set:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

See `DEPLOY.md` for the public launch steps.
