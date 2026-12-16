# CM Shri School – Student Skills Portal

A production-quality web application for authorised school teachers to manage students and their skills across extracurricular and technical domains (Web Designing, App Development, Robotics, AI, ML, Graphic Designing, Coding, Electronics, 3D Designing, Digital Marketing and unlimited admin-created categories).

## Features

- **Authentication:** Supabase Auth — login, admin-restricted account creation, forgot/reset password, secure sessions, logout. No public registration.
- **Roles:** `admin` (full access, teacher management, category management, permissions) and `teacher` (add/edit students, photos, view records).
- **Dashboard:** Welcome message, totals, recently added students, recent activity, quick actions, global search.
- **Skill Categories:** Dynamic create/rename/edit/delete (admin), clickable cards with student counts. Deleting a category requires safe reassignment — students are never silently deleted.
- **Students:** Spreadsheet-style table with photo, name, class, section, roll no., phone, skill, description/achievements, dates. Add/edit/delete (with confirmation), search, class/section filters, sorting, pagination, profile page, CSV export, duplicate roll detection per class+section.
- **Photos:** JPG/JPEG/PNG/WebP validation (max 5 MB), Supabase Storage (`student-photos` bucket), neutral default avatar, replace/remove.
- **Extras:** Global search, activity audit logs, printable profiles, empty states, toasts, skeletons, form validation, light/dark themes, responsive layout, Framer Motion micro-animations.

## Tech Stack

- **Frontend:** Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS, Lucide icons, Framer Motion, react-hot-toast
- **Backend:** Supabase — Auth, PostgreSQL, Storage, Row Level Security (RLS)

## Security

- **Authentication:** Supabase Auth — bcrypt-hashed passwords, HTTP-only session cookies, no plaintext anywhere, forgot/reset via Supabase email.
- **Authorisation:** ADMIN/TEACHER roles enforced **server-side** on every admin API route *and* at the database via Row Level Security — the UI hiding a button is never the only guard.
- **Secrets:** only `.env.example` placeholders are committed; the service-role key exists solely in Netlify server env vars and is never bundled into frontend code.
- **HTTP security headers** (via `next.config.mjs`): Content-Security-Policy, `X-Frame-Options: DENY`, `nosniff`, HSTS, Referrer-Policy, Permissions-Policy; `X-Powered-By` removed.
- **Rate limiting** on server-side account APIs (defence in depth on top of Supabase Auth's own limits).
- **Input validation** on every form and API payload; duplicate roll numbers blocked at the database constraint level.
- **Audit trail:** create/update/delete actions recorded in `activity_logs`.
- **Dependencies:** `npm audit` → 0 vulnerabilities; running on a supported, patched Next.js/React line (no EOL frameworks).
- **Privacy:** student photos and phone numbers are only reachable by signed-in school staff; obtain school approval/consent before entering real records.

## Project Structure

```
src/
  app/
    (auth)/login, register, forgot-password, reset-password
    (dashboard)/dashboard, categories, categories/[id], students, students/[id], teachers, activity, settings
    api/admin/create-teacher, api/admin/delete-teacher
  components/ (ui, layout, students, categories)
  lib/ (supabase client/server, auth context, types, utils)
supabase/migrations/001_initial_schema.sql
public/logo.svg (replace with official logo — see below)
```

## Official Logo & Colour Palette

The official CM Shri School logo (provided by the school administrator) is included at `public/logo.jpg` and is used automatically in the sidebar, auth pages, favicon and web manifest (`Logo.tsx` falls back to a neutral "CM" monogram only if the file is missing — never a broken image).

The website palette is extracted directly from the logo:

| Colour | Hex | Usage |
|---|---|---|
| White | `#ffffff` | Default (light) theme background |
| Navy blue | `#274a6c` (+ scale) | Primary buttons, links, active nav, gradients |
| Lotus gold | `#efaf11` (+ scale) | Hero highlights, primary CTA, accents |
| Flame red | `#d93f1a` (+ scale) | Destructive actions, accents |

Dark theme is opt-in via the header toggle. To update the logo later, simply replace `public/logo.jpg` with the new file (same name).

## Supabase Setup (5 minutes, once)

1. Create a project at https://supabase.com.
2. In **SQL Editor**, run `supabase/migrations/001_initial_schema.sql`
   — *or skip this*: if you set `SUPABASE_DB_URL` in Netlify (step 5 below), the migration runs automatically on every deploy.
3. In **Authentication → URL Configuration**, set **Site URL** to your live site (e.g. `https://your-site.netlify.app`) and add `https://your-site.netlify.app/auth/callback` to redirect URLs.
   - Email/password sign-in works immediately (Supabase sends a confirmation email on first sign-up).
   - **Google sign-in (optional):** Authentication → Providers → Google → enable, paste OAuth Client ID + Secret from Google Cloud Console, add `https://your-site.netlify.app/auth/callback` as an authorized redirect URI in Google Cloud.
4. Copy `.env.example` to `.env.local` (local dev) — placeholders only:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
   SUPABASE_SERVICE_ROLE_KEY=<service role key — server only>
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   SUPABASE_DB_URL=postgres://postgres.<ref>:<password>@pooler.supabase.com:5432/postgres
   ```

### First account = Admin (zero manual SQL)

Open `/register` (linked from the login page). **The very first account created is automatically promoted to ADMIN** by a database trigger — no manual role editing. Every account created afterwards defaults to `teacher`. All further teachers are invited from **Teachers → Invite Teacher** (server-side admin API; admins stay logged in).

> **Security:** Never commit `.env.local`, service-role keys, or real student data. The service-role key is used only inside `src/app/api/admin/*` server routes. RLS is enabled on all tables; only authenticated users can read/write.
>
> After onboarding, in Supabase **Authentication → Providers → Email** you can turn **off "Allow new users to sign up"** so nobody can self-register — accounts are then created only by an admin.

## Deploy on Netlify (no manual file running)

1. Push this repo to GitHub, then in Netlify: **Add new site → Import an existing project** and pick the repo.
2. Netlify picks up `netlify.toml` automatically (Next.js runtime + Node 20). Build command: `node scripts/setup-db.mjs && npm run build`.
3. In **Site settings → Environment variables**, add:
   | Variable | Where it comes from |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
   | `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API (keep secret) |
   | `SUPABASE_DB_URL` | Supabase → Dashboard → Connect → Postgres (session pooler) |
4. Deploy. The build applies the database migration automatically — no SQL to run by hand.
5. Open the site → **Create the first admin account** → you're in.

If a variable is missing, the app shows a friendly setup screen listing exactly what to add (it never crashes). If the database isn't reachable, the dashboard shows a banner with instructions.

## Local Development

```bash
npm install
cp .env.example .env.local   # fill with your Supabase values
node scripts/setup-db.mjs    # optional: apply migrations locally
npm run dev                  # http://localhost:3000
npm run build                # production build (type-checks too)
```


## Database Schema

- `profiles(id FK auth.users, email, full_name, role admin|teacher, avatar_url, timestamps)`
- `skill_categories(id, name unique, description, icon, color, created_by, timestamps)`
- `students(id, full_name, class, section, roll_number, phone_number, category_id FK restrict, description, achievements, notes, photo_url, photo_path, created_by, timestamps, unique(class,section,roll_number))`
- `activity_logs(id, user_id, user_email, action, entity_type, entity_id, details jsonb, created_at)`
- Storage bucket `student-photos` (public read, authenticated write)

## Quality Checklist

- [ ] Run SQL migration in Supabase
- [ ] Create first admin, test login/logout + password reset
- [ ] Test admin vs teacher roles (Teachers page hidden for teachers)
- [ ] Test category CRUD + safe delete with reassignment
- [ ] Test student CRUD, photo upload/replace/remove, default avatar
- [ ] Test search, filters, sorting, pagination, CSV export
- [ ] Test persistence after refresh / another browser
- [ ] Test responsive layouts (mobile/tablet/desktop)
- [ ] Obtain school approval + consent before using real student records/photos

## License / Privacy

Student data (phone numbers, photographs) is sensitive. Only authorised personnel should access it. Obtain school approval and appropriate consent before using real records.
