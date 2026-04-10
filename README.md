# Mindful Track Dashboard

This is a web-based mental health tracking app built with React, Vite, and Supabase.

## Features

- Mood check-in form
- Journal entry form
- Self-care habit tracker
- Quick notes checklist with completed-note strike-through
- Dashboard charts for weekly mood trends and mood balance
- AI-generated focus guidance based on the latest mood, journal, and trend data
- Supabase-hosted PostgreSQL for real saved records
- Direct Supabase client integration from the app
- Realtime updates when Supabase data changes
- Responsive glass-style interface

## Run locally

1. Install Node.js 18 or newer.
2. Open a terminal in this folder:

```bash
cd "/Users/sohamdudhat/Documents/New project/mindful-track-dashboard"
```

3. Install dependencies:

```bash
npm install
```

4. Create a `.env` file in the project root:

```bash
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
OPENAI_API_KEY=your-openai-api-key
```

5. Run the SQL in [supabase-schema.sql](/Users/sohamdudhat/Documents/New%20project/mindful-track-dashboard/supabase-schema.sql) inside your Supabase SQL Editor.
   This schema also adds the tables to Supabase Realtime so changes can sync back into the app.

6. Start the app:

```bash
npm run dev
```

7. Open the local Vite URL shown in the terminal.

## Supabase details

- Project URL and anon key come from your Supabase project settings
- Tables used: `moods`, `journals`, `habits`, `focus_actions`, and `quick_notes`
- Schema setup file: [supabase-schema.sql](/Users/sohamdudhat/Documents/New%20project/mindful-track-dashboard/supabase-schema.sql)

## Available scripts

```bash
npm run dev
npm run build
```
