# Izhevsk Place

City events in Izhevsk: discover, buy tickets, post your own event, moderate submissions.
This repository contains the **frontend only**, built from the Figma file "Izhevsk Place". Every backend call is mocked in memory.

Stack: React 19, Vite 6, Tailwind CSS v4, React Router 7.

## Run

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run lint
```

## Screens

| Route | Screen |
| --- | --- |
| `/` | Discovery / landing |
| `/events/:id` | Event details |
| `/events/:id/checkout` | Checkout / get ticket |
| `/tickets/:ticketId` | Ticket confirmation |
| `/calendar` | Calendar |
| `/archive` | Archive (past events) |
| `/add-event` | Add event |
| `/moderation` | Moderation queue. Shows "access denied" unless the user is a moderator |
| `/profile` | Profile, including the light/dark theme switch |

Every screen has a desktop layout (from 1024px up) and a mobile layout (below 1024px), in both light and dark mode.

## Mocked flows

All state lives in `src/context/StoreContext.jsx` and resets on reload.

- **Post an event:** `/add-event` creates a *pending* event. It appears in the moderation queue, and once approved it shows up on the landing page and calendar.
- **Moderation:** regular users see the access-denied screen. To enter moderator mode, open `/moderation?as=moderator` or use the demo link on that screen.
- **Tickets:** event → checkout → confirmation. The ticket is also listed on the profile page. Payment is a visual mock only; no card data is processed.
- **"Today"** is fixed to **29 Nov 2026**, the week shown in the designs (`TODAY` in `src/data/events.js`).

## Theme

Light/dark is a class on `<html>` (`.dark`). The app follows the OS setting until the user picks a theme on the profile page, and remembers that choice in `localStorage`. Adding `?theme=dark` or `?theme=light` to any URL forces a theme, which is handy for screenshots.

## Design tokens

`src/index.css` defines every Figma variable under its exact Figma name, for light and dark:
- colours as Tailwind theme colours (`text-text-primary`, `bg-bg-card`, `border-border-divider`, …)
- Figma text styles as utilities (`heading-xl`, `body-md`, `label-xs`, …)
- radius and shadows

Icons are Figma SVGs, normalised by `scripts/make-icons.py` and rendered as CSS masks (`<Icon name="pin" />`), so they follow the text colour in both themes.

## Project layout

```
src/
  components/layout/   TopNav, Footer, TabBar (mobile), MobileTopBar, Page shell
  components/ui/       Button, Pill, Avatar, EventCard, DayChip, CategoryChip, Icon, …
  context/             StoreContext (mock backend), ThemeContext
  data/                events + per-page seed data
  pages/<Screen>/      one folder per screen
public/
  icons/               mask icons (generated from Figma)
  figma/<screen>/      images and SVGs exported from Figma
scripts/
  figma-assets.py      downloads the assets referenced by a Figma design-context dump
  make-icons.py        converts Figma SVGs into theme-able mask icons
  shot.mjs             screenshots a route with local Chrome (design QA)
```

Known gaps and design questions are listed in [issues.md](issues.md).
