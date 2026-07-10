# ChoreFlow

A tablet-first progressive web app for tracking daily, weekly, and monthly chores. It uses one shared Supabase login and stores all chore and completion data in the cloud.

## Features

- Large landscape-tablet dashboard with responsive phone and desktop layouts
- Daily, weekly, and monthly recurrence
- One-tap **Mark done** and **Undo**
- Completion history
- Add, edit, pause, activate, and delete chores
- One shared account that works from any device
- Installable PWA shell
- Supabase Row Level Security

## 1. Create the Supabase project

1. Create a project at Supabase.
2. Open **SQL Editor**, paste `supabase/schema.sql`, and run it.
3. Open **Authentication → Users** and create the one shared user.
4. Open **Authentication → Providers → Email**. Keep email/password enabled.
5. Turn off public sign-ups in the authentication settings so only your manually created shared user can sign in.

## 2. Configure the app

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Add the project URL and publishable/anon key from **Supabase → Project Settings → API**.

## 3. Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000` and sign in with the shared user.

## 4. Deploy

1. Push this folder to a GitHub repository.
2. Import it into Vercel.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in Vercel's environment variables.
4. Deploy.
5. In Supabase Authentication URL settings, add your Vercel production URL as the Site URL.

## PWA installation

On iPad/iPhone, open the deployed site in Safari and choose **Share → Add to Home Screen**. On Android or desktop Chrome/Edge, use the browser's **Install app** option.

## Important offline note

The app shell is cached, but creating or completing chores currently requires an internet connection. A true offline write queue and conflict resolution layer would be a separate enhancement.
