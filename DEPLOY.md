# Public Launch Guide

This is the shortest path to make the site available to friends on their phones.

## 1. Create Supabase

1. Go to https://supabase.com and create a project.
2. Open the SQL Editor.
3. Paste and run everything in `supabase/schema.sql`.
4. Open Project Settings > API.
5. Copy:
   - Project URL
   - `service_role` key

Keep the `service_role` key private. Do not put it in browser code or send it to users.

## 2. Create Vercel Project

1. Go to https://vercel.com and create a project.
2. Import this folder as a Next.js project.
3. In Vercel project settings, add these Environment Variables:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD`
4. Deploy.

## 3. After Deploy

Open the Vercel URL, then test:

- Register a worker account.
- Register an employer account.
- Employer posts a job.
- Admin logs in and approves the job.
- Worker applies for the job.
- Admin sees the application.

## Important

The current auth system is good enough for MVP testing, but before real public launch you should add:

- Email verification.
- Password reset.
- Privacy policy.
- Terms and labor/legal disclaimer.
- Strong admin password.
- A real domain.
