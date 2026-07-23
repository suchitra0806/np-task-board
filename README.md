# Flow — Kanban Task Board

A polished, drag-and-drop Kanban board built for the Next Play Games internship assessment. React + TypeScript + Vite + Tailwind on the frontend, Supabase (Postgres + anonymous auth + Row Level Security) on the backend.

## Features

- Drag-and-drop board across **To Do / In Progress / In Review / Done**, backed by [`@dnd-kit`](https://dndkit.com/) with optimistic updates
- Guest accounts via Supabase anonymous auth — each browser gets its own isolated task list, enforced by RLS
- Labels/tags with board-wide filtering
- Priority levels and due-date urgency badges (overdue / due soon)
- Search by title
- Live board stats (total / completed / overdue)
- Loading skeletons, empty states, inline error banners

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4
- `@dnd-kit/core` + `@dnd-kit/sortable`
- `@supabase/supabase-js`
- `date-fns`, `lucide-react`

## Local setup

1. `npm install`
2. Create a [Supabase](https://supabase.com/dashboard) project (free tier).
3. In **Authentication → Sign In / Providers**, enable **Anonymous Sign-Ins**.
4. In the **SQL Editor**, run [`supabase/schema.sql`](supabase/schema.sql) to create the `tasks`, `labels`, and `task_labels` tables with RLS policies.
5. Copy `.env.example` to `.env.local` and fill in your project's **Project URL** and **anon/publishable key** (Project Settings → Data API / API Keys).
6. `npm run dev`

## Database schema

See [`supabase/schema.sql`](supabase/schema.sql) for the full SQL, including RLS policies scoping every row to `auth.uid()`.

## Deployment

Deployed on Vercel. Build command `npm run build`, output directory `dist`. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment variables (the anon/publishable key is safe for client-side exposure — RLS is the actual security boundary).
