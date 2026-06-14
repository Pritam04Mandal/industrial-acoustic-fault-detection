# Frontend — FactoryGuard Dashboard

Next.js 14 (App Router) dashboard for uploading industrial audio files, viewing real-time predictions, and browsing the full prediction history.

## Stack

| Component | Detail |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Data fetching | TanStack Query v5 |
| Charts | Recharts |
| Icons | Lucide React |

## Setup

```bash
# from the frontend/ directory
npm install
```

Requires the backend running at `http://localhost:8000`.  
If your backend is on a different host/port, update the base URL in `lib/api.ts`.

## Run

```bash
npm run dev      # development — http://localhost:3000
npm run build    # production build
npm run start    # serve production build
```

## Pages

| Route | Description |
|---|---|
| `/` | Dashboard — live stats, machine status cards, daily trend chart |
| `/analyse` | Upload a `.wav` file, select machine type, get instant prediction |
| `/history` | Paginated prediction log with search, machine, status, and date filters |

## Project Structure

```
frontend/
├── app/
│   ├── (dashboard)/
│   │   ├── page.tsx          # Dashboard home
│   │   ├── analyse/          # Audio upload & prediction
│   │   └── history/          # Prediction history table
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── ui/                   # shadcn/ui primitives
│   ├── charts.tsx
│   ├── icons.tsx
│   └── topbar.tsx
└── lib/
    └── api.ts                # API client (TanStack Query)
```
