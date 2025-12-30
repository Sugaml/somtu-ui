## LibraryIntelligence

Modern library management UI for students and librarians. Provides role‑based access, book and student management, borrowing workflows, analytics dashboards, notifications, and a responsive UI.

### Highlights
- Role‑based access (Student, Librarian)
- Book catalog, inventory and student management
- Borrow/issue flows, due/overdue tracking and stats
- Analytics dashboard with charts
- Notification bell with unread badge, list, and “Mark all as read”
- Profile page with details and reset password
- Responsive navbar (bell + avatar on small screens) and mobile menu

---

## Tech Stack
- React 18 + TypeScript, Vite
- Wouter (routing)
- TanStack Query (server state)
- Tailwind CSS + shadcn/ui (Radix primitives)
- lucide-react (icons)

Backend & DB are external; the UI calls a REST API at `http://localhost:8080/api/v1/lms`.

---

## Getting Started

### Prerequisites
- Node.js 18+ (recommended Node 20+)
- npm (or pnpm/yarn)

### Install
```bash
npm install
```

### Development
```bash
npm run dev
```
Open the printed local URL in your browser.

### Type Check / Build / Preview
```bash
npm run check   # TypeScript check
npm run build   # Production build
npm run preview # Preview the build locally
```

### Docker (optional)
```bash
docker build -t library-intelligence .
docker run -p 5173:5173 library-intelligence
```

---

## Configuration
- API base URL: the UI currently uses absolute URLs like `http://localhost:8080/api/v1/lms/...` in `client/src/lib/*` modules.
- Auth storage keys:
  - `auth-token`: JWT access token (string)
  - `auth-user`: serialized user object

If you want to centralize API base URL, introduce `VITE_API_BASE_URL` and replace hard‑coded URLs accordingly.

---

## Features & Screens

### Authentication & Authorization
- Login saves `auth-token` and `auth-user` to localStorage
- Protected routes redirect based on role:
  - Student → `/student-dashboard`
  - Librarian → `/librarian-dashboard`

### Navbar
- Top‑right: notification bell and profile avatar only
- Mobile: hamburger opens a side sheet with nav links, Profile, and Logout
- Avatar dropdown: Profile, Logout
  - Logout shows a confirmation dialog and redirects to login on confirm

### Notifications
- GET `/notifications` displayed in dropdown
- Unread badge shows count
- “Mark all as read” → POST `/notifications/read-all` then refetch

### Profile
- GET `/profiles/me` displays profile details
- POST `/users/reset-password` to change password
- Route: `/profile`

### Librarian
- `/librarian-dashboard`: charts and stats (books, overdue, requests, etc.)
- `/inventory-management`: inventory stats
- `/student-management`: student list
- `/issue-management`: borrowing/issuing overview
- `/reports`: reports
- `/book/:id`, `/update-book/:id`, `/add-book`

### Student
- `/student-dashboard`: student landing
- `/book-catalog`: browse/search books
- `/my-books`: currently borrowed, due dates
- `/qr-scanner`: utility

---

## Directory Structure (frontend)
```
client/
  src/
    components/
      layout/        # navbar, sidebar
      ui/            # shadcn/ui wrappers (dropdown, dialog, sheet, etc.)
    hooks/           # auth, mobile, toast
    lib/             # API clients (auth, books, students, borrows, dashboard, notifications, profile)
    pages/           # route pages (dashboards, management, profile)
    App.tsx          # routes + providers
    main.tsx         # React entry
```

---

## Important Modules
- `client/src/lib/auth.ts`: login/logout helpers and auth storage
- `client/src/lib/notification.ts`: notifications API (`fetchNotifications`, `markAllNotificationsRead`)
- `client/src/lib/profile.ts`: profile and reset password
- `client/src/components/layout/navbar.tsx`: bell, avatar dropdown, mobile menu, logout confirm
- `client/src/components/ui/confirm-dialog.tsx`: reusable confirmation dialog

---

## Common Flows

### Login
1. POST `/users/login`
2. Save token to `auth-token`, user to `auth-user`
3. Redirect to role‑based dashboard

### Notifications
1. Open bell → fetch list (React Query)
2. Show unread badge and items
3. “Mark all as read” → POST `/notifications/read-all` → refetch

### Logout
1. Avatar → Logout → confirmation dialog
2. On confirm: clear `auth-user`, redirect to `/`

---

## Scripts
- `npm run dev`: start Vite dev server
- `npm run build`: build production assets
- `npm run preview`: preview built app
- `npm run check`: TypeScript check

---

## Conventions
- TypeScript everywhere, explicit types on public APIs
- React Query for server state; avoid duplicating server data in component state
- Tailwind utility classes; prefer semantic component composition
- Confirmation dialog for destructive actions (logout/delete/update)

---

## Roadmap / Ideas
- Centralize API base URL via `VITE_API_BASE_URL`
- Add unit tests for API clients and hooks
- Add granular notification read/unread actions
