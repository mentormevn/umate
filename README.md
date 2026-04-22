# Umate — Next.js Project Structure

This repo contains the Umate prototype assets and a suggested Next.js (App Router) structure for turning it into a real app.

## Cách chạy file HTML prototype ngay lập tức:
Mở file `index.html` trực tiếp trong trình duyệt — không cần cài đặt gì.

## Cách tạo Next.js project thật:

```bash
npx create-next-app@latest umate --typescript --tailwind --app --yes
cd umate
npm install
npm run dev
```

## Cấu trúc thư mục Next.js:
```
umate/
├── app/
│   ├── layout.tsx          ← Root layout + Sidebar
│   ├── page.tsx            ← Dashboard (/)
│   ├── focus/page.tsx      ← Focus Session (/focus)
│   ├── leaderboard/page.tsx
│   ├── planner/page.tsx
│   ├── rooms/page.tsx
│   └── profile/page.tsx
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   └── Topbar.tsx
│   ├── dashboard/
│   │   ├── StatsGrid.tsx
│   │   ├── QuickStart.tsx
│   │   ├── RoomsList.tsx
│   │   └── ActivityFeed.tsx
│   ├── focus/
│   │   ├── TimerRing.tsx
│   │   └── FocusControls.tsx
│   └── ui/
│       ├── Toast.tsx
│       └── Badge.tsx
├── lib/
│   ├── store.ts            ← Zustand state management
│   └── types.ts
└── styles/
    └── globals.css         ← Design tokens từ file HTML
```

## Thư viện cần cài:
```bash
npm install zustand            # State management
npm install @supabase/supabase-js  # Database + Realtime
npm install lucide-react       # Icons
npm install framer-motion      # Animations
```

## Biến môi trường (.env.local):
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```
