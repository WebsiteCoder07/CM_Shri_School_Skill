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

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Lucide icons, Framer Motion, react-hot-toast
- **Backend:** Supabase — Auth, PostgreSQL, Storage, Row Level Security (RLS)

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

## Official Logo

Do **not** recreate the official logo. Place the school's official logo file at `public/logo.png` (or `.svg`) and update `src/components/layout/Logo.tsx` to render `<img src="/logo.png" alt="CM Shri School logo" />`. The current `public/logo.svg` is a temporary placeholder.

## Supabase Setup (required)

1. Create a project at https://supabase.com.
2. In **SQL Editor**, run `supabase/migrations/001_initial_schema.sql` (creates tables, indexes, RLS policies, storage bucket, seed categories, and the `handle_new_user` trigger).
3. In **Authentication → Providers → Email**, ensure Email is enabled. In **Authentication → URL Configuration**, add your site URL and `http://localhost:3000/reset-password` to allowed redirect URLs.
4. Copy `.env.example` to `.env.local` and fill:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
   SUPABASE_SERVICE_ROLE_KEY=<service role key — server only>
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
5. Create the first admin: sign up via `/register`, then in Supabase Table Editor set `profiles.role = 'admin'` for that user (or run `update profiles set role='admin' where email='you@school.edu';`). All further teachers are created from **Teachers → Invite Teacher** (uses the server-side admin API, so admins stay logged in).

> **Security:** Never commit `.env.local`, service-role keys, or real student data. The service-role key is only used in `src/app/api/admin/*` server routes. RLS is enabled on all tables; only authenticated users can read/write.

## Local Development

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run start
```

## Deployment (Vercel)

1. Push to GitHub (this repo).
2. Import into Vercel, set the four env vars above (Production + Preview).
3. Deploy. Add your production URL to Supabase Auth redirect URLs.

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
