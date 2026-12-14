# Bijli Dost — AI Electricity Bill Intelligence Platform

Bijli Dost is a full-stack electricity bill intelligence platform designed for Pakistani households (LESCO, FESCO, IESCO, MEPCO, GEPCO, HESCO, SEPCO, PESCO, QESCO, and K-Electric).

## Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, shadcn/ui primitives, Recharts
- **Backend:** Node.js, Express, Multer (4 MB PDF/JPG/PNG validation)
- **AI:** Google Gemini API (`@google/genai`) — strictly server-side
- **Database:** Supabase (`profiles`, `electricity_bills`, `bill_analysis`, `appliance_calculations`) with automatic **Demo Mode** when Supabase credentials are not configured

## Six Implemented Screens

1. **Landing Page** (`/`) — Hero, Dashboard preview, How It Works, Core Features, 10 Supported Pakistani DISCOs, FAQ, English/اردو toggle
2. **Main Dashboard** (`/dashboard`) — 4 KPI cards, Recharts monthly kWh & PKR charts, AI insight card, recent activity
3. **Bill Scanner** (`/scan`) — Drag-and-drop upload (PDF/JPG/PNG up to 4 MB), provider selector, live preview, 4-step AI processing pipeline, Demo Sample mode
4. **AI Bill Analysis** (`/analysis`, `/analysis/:id`) — Hero strip, Recharts donut chart, detailed charge breakdown, meter readings & uncertain-field flags, English/اردو insights, month-over-month comparison, report download
5. **Electricity Calculator** (`/calculator`) — Interactive appliance wattage/hours/days calculator, custom appliance support, Recharts load breakdown, AI saving tips
6. **Bill History** (`/history`) — Dual-axis Recharts trend chart, search + month/provider filters, desktop table & mobile card layout

## Local Setup

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` in the project root and set `GEMINI_API_KEY`:
   ```env
   PORT=3001
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-3-flash-preview
   SUPABASE_URL=
   SUPABASE_ANON_KEY=
   VITE_SUPABASE_URL=
   VITE_SUPABASE_ANON_KEY=
   ```
   > **Security:** Never expose `GEMINI_API_KEY` in `client/` or with a `VITE_` prefix. The app uses only the Supabase anon key, with Row Level Security; it never needs the service-role key. `.env` is protected by `.gitignore`.

3. **Run development servers (Backend + Frontend):**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:3001`

4. **Connect Supabase (Optional):**
   Run `supabase/schema.sql` in your Supabase SQL Editor and add `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY` to `.env`. Until then, the app runs in full **Demo Mode** with realistic Pakistani household data. Demo data is kept in server memory, separately for each browser, and is lost when the server restarts.

## Production Build & Vercel Deployment

```bash
npm run build
```

1. Push the repository to GitHub (`.env` is excluded via `.gitignore`).
2. Import the project in Vercel.
3. Add `GEMINI_API_KEY`, `GEMINI_MODEL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `VITE_SUPABASE_URL`, and `VITE_SUPABASE_ANON_KEY` in Vercel Project Settings → Environment Variables.
4. Deploy using `vercel.json`.
