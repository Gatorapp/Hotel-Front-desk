# LodgeDesk

Real-time room status and task coordination tool for small independent motels.
Inspired by [OpenHotel PMS](https://openhotel.com) — a real-time interactive dashboard
where the front desk, housekeeping, and maintenance all see the same picture of the
property and can update room status, leave notes, and create tasks from a single screen.

## What it does

- **Front desk dashboard** — live room board showing which rooms are Occupied,
  Checked out, Cleaning, Ready, Maintenance, or Out of order.
- **Click a room** to change its status, set guest name, leave notes that all staff
  can see, and create a housekeeping or maintenance task.
- **Housekeeping queue** — turnover/cleaning tasks assigned to housekeepers, with
  Start / Done / Reopen actions and priority filters.
- **Maintenance queue** — repair tickets with urgent / high / normal / low priority.
- **Live activity feed** — every status change and task update streams to all
  connected screens via Server-Sent Events (SSE). Open the app in two browser
  windows and watch updates appear instantly in both.

## Tech stack

| Layer       | Choice                                |
| ----------- | ------------------------------------- |
| Framework   | Next.js 14 (App Router)               |
| Language    | TypeScript                            |
| Styling     | Tailwind CSS                          |
| Icons       | lucide-react                          |
| Realtime    | Server-Sent Events (`/api/events`)    |
| Data store  | In-memory (swap for Postgres/Prisma)  |
| Dates       | date-fns                              |

## Getting started

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. You'll be redirected to `/dashboard`.

> The app ships with seeded data: 20 rooms across 2 floors with a realistic mix of
> statuses, plus housekeeping and maintenance tasks.

## Opening in Visual Studio Code

1. Unzip `lodgedesk.zip`.
2. In VS Code: **File → Open Folder…** and choose the `lodgedesk` directory.
3. Open a terminal (`` Ctrl+` ``) and run `npm install && npm run dev`.
4. Recommended extensions: **ESLint**, **Tailwind CSS IntelliSense**, **Prettier**.

## Project structure

```
lodgedesk/
├── app/
│   ├── api/
│   │   ├── rooms/route.ts            # GET all rooms
│   │   ├── rooms/[id]/route.ts       # GET / PATCH a single room
│   │   ├── tasks/route.ts            # GET / POST tasks
│   │   ├── tasks/[id]/route.ts       # PATCH / DELETE a task
│   │   └── events/route.ts           # SSE stream for live updates
│   ├── dashboard/page.tsx
│   ├── rooms/page.tsx
│   ├── housekeeping/page.tsx
│   ├── maintenance/page.tsx
│   ├── layout.tsx
│   └── globals.css
├── components/
│   ├── Sidebar.tsx
│   ├── TopBar.tsx
│   ├── RoomGrid.tsx
│   ├── RoomCard.tsx
│   ├── RoomDetailModal.tsx
│   ├── StatusBadge.tsx
│   ├── StatsBar.tsx
│   ├── TaskList.tsx
│   └── ActivityFeed.tsx
├── lib/
│   ├── store.ts                      # In-memory data + event bus
│   └── status.ts                     # Status/priority styling metadata
├── types/index.ts                    # Shared TS types
├── tailwind.config.ts
├── next.config.mjs
└── package.json
```

## Where to take it next

- Replace `lib/store.ts` with **Prisma + Postgres** (or **Supabase** for built-in
  realtime). The API routes are written so swapping the store is a localized change.
- Add **authentication** with NextAuth — roles for Front desk, Housekeeper, and
  Maintenance, each with their own default view.
- Push notifications to mobile devices when an urgent maintenance ticket is
  created.
- Daily checklist / arrival list / departure list views.
- Reporting: average turnover time, room-down hours, tickets per room per month.

## License

MIT — use freely. Inspired by OpenHotel's PMS UX, but built from scratch.
