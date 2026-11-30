# Issues

Problems found while building Izhevsk Place from the Figma file. The status of each item is noted where it matters.

## 1. Build problems (all resolved)

| Problem | What happened | Resolution |
| --- | --- | --- |
| Figma file couldn't be read | The first Figma account connected had no access to the file, so every MCP call failed with "you don't have edit access". | Resolved after the connector was switched to an account with access. |
| Blank page in new Chrome versions | Recent Chrome makes `window.scrollTo()` return a Promise. An effect written as `useEffect(() => window.scrollTo(0, 0))` returns that Promise, React treats it as a cleanup function and crashes ("destroy is not a function"). | Effects use block bodies (`src/App.jsx`). |
| Profile crashed after a purchase | Checkout saves `ticket.tier` as a list of order lines; Profile expected a string. | Profile handles both shapes (`src/pages/Profile/Profile.jsx`). |
| Icons broke in dark mode | Figma exports bake the colour into each SVG (`#151515` at 36% opacity, for example). | `scripts/make-icons.py` turns them into black masks, and `<Icon>` tints them with the current text colour. |
| Buttons 2px too tall | Figma draws strokes inside the shape; a CSS border adds to the size. | `Button` subtracts the 1px border from its padding, so buttons are 38px / 30px as in Figma. |
| Headless screenshots blank or hanging | Chrome's `--virtual-time-budget` never settles because of the hero carousel's timers. | Use `scripts/shot.mjs` (puppeteer-core with the installed Chrome) instead. |

## 2. Frames that disagree with each other

The design contradicts itself here. We chose one side each time; the design team should confirm.

1. **"Удмуртский день матери" (mother-day) has two versions.**
   - Landing frame: 19:00, hosted by Udmurt House of Friendship, Concerts, 500 ₽.
   - Event-details frame: "Udmurt Mother's Day", 12:00–14:00, DK Aksion, Kids & family, 350 ₽.
   - What we did: the landing card uses the landing values. Details, checkout and confirmation use the details values, through an override in `src/data/eventDetails.js`. So the same event looks different depending on the page.
2. **Calendar and archive disagree about November.**
   - The calendar marks events on 28 Oct and 1, 5, 11, 13, 14, 17, 19, 22, 24 and 26 Nov. The archive lists only 6 November events on other dates.
   - Both sets are seeded, so the calendar matches its frame, but the archive shows "November 2026 · 16 events" instead of 6.
   - The desktop and mobile calendar frames also disagree with each other (26 vs 27 Nov).
3. **Two stand-up nights in the moderation queue.**
   - The profile frame shows the user's own pending "Stand-up open mic" (10 Dec, Bar "Kosmos").
   - The moderation frame shows a different "Stand-up open mic" (4 Dec, Bar "Kalashnikoff", @izh_standup).
   - Both are seeded, so the queue shows two cards with the same title.
4. **RAM / Грязный Рамирес** is dated Sun 29 Nov in the archive frame. The archive only lists events before "today" (29 Nov), so it is seeded on 28 Nov.
5. **Calendar day panel:** the design's third row for 29 Nov is "Анжелина, Мали и Джедже", which the landing frame places on 30 Nov. A different 29 Nov event is shown instead.

## 3. Deliberate deviations from the design

- **Counts come from the mock data, not the frame.** For example "38 events this week", "Approved · 12", "Saved 5". Every count reflects what the store actually holds.
- **User identity is one mock user everywhere.** "Alina Belova / alina@example.com / АВ". The frames use placeholders such as "Anna Volkova / anna@example.ru".
- **Checkout starts at 1 ticket.** The frame shows Standard × 2; we default to 1 so nobody buys two by accident.
- **The iOS status bar** drawn at the top of every mobile frame is device chrome and isn't rendered.
- **The landing hero has three slides.** Only the first slide's copy is in Figma. Slides 2 and 3 reuse the hero image with copy taken from their captions ("Jazz night at Teatralnaya", "Winter fair on Central Square"). The play icon, used when the slideshow is paused, isn't in Figma.
- **The landing timeline is in two places.** On desktop the "Your week" strip starts the timeline from the selected day; on mobile the same happens with the day chips. The design shows only the default state.
- **Radio dots, ticket notches and calendar dots** are drawn in CSS from theme tokens instead of the Figma SVGs, which hard-code light-mode colours. The geometry is unchanged.
- **Mobile venue pin (add event)** is a solid pin. The Figma glyph is a two-tone outline, which a single-colour mask icon can't reproduce.
- **Profile divider:** the Figma divider under the profile toggle rows has a broken variable fallback and renders black. We used the normal divider token.
- **Event-detail ticket options** shift by 2px when selected. This is in the Figma component: only the selected option has a border.

## 4. UI added because the design doesn't cover it

- **Desktop profile.** There is no desktop frame. It is derived from the mobile frame: a 340px sidebar for the profile and settings, and the Going/Hosting/Saved lists in the main column.
- **Theme control:** Profile → Appearance (Light / Dark / System) is the only theme switch, as in the profile frame. It also works on desktop.
- **Add event, mobile:** the mobile frame has no Category or District fields, but the data needs them, so we added a category chip row and a district select.
- **Add event, desktop:**
  - The desktop frame has no Online field. Choosing Online swaps District and Address for a Link field.
  - The desktop frame has no Price field. Choosing Paid shows "Price from" (taken from the mobile frame).
- **Add event success state:** not designed. We show an inline confirmation card.
- **Moderation:**
  - Reject-reason form, Undo bar, preview panel and empty states.
  - The demo way into moderator mode: `/moderation?as=moderator`, or "Demo: continue as moderator" on the access-denied screen.
- **Event details, free events:** no free event is designed. Its RSVP card copy ("Registration", "You're going") is ours.
- **Not-found and empty states** across pages.
- **Ticket confirmation without a ticket:** if the ticket is missing (for example after a reload), a demo ticket is shown.
- **Mock content:** weather ("−4° · Light snow") is static text, and the QR code is a static image from Figma.

## 5. Limits of the mock

- **Nothing is saved.** All state is in memory and resets on reload; only the theme and the add-event draft use `localStorage`.
- **Moderator access is checked only in the browser.** `?as=moderator` must not survive into a real backend.
- **Payment is visual only.** No card data is collected or validated.
- **Events can't be edited.** "Edit & preview" in moderation only previews, because the store has no update action.
- **Submissions are matched to the user by name** (`submittedBy`), not by user id.
- **Language switch (EN/RU)** changes only the switch itself; the app isn't translated.
- **Pages set only the browser-tab title.** There are no per-page meta descriptions or social-preview tags yet.

## 6. Code clean-up for later

- Several pages built their own versions of shared components because the shared ones were missing a variant. These could move into `src/components/ui/`:
  - Event row, from Calendar
  - Segmented control, Toggle, Banner, from Profile
  - Archive card
  - Coloured tags (orange and red), from Moderation
  - Avatar tints and a 48px avatar size
- `Button` always sets `inline-flex`, so passing `hidden` in `className` has no effect. Pages wrap it in a `div` instead; adding `tailwind-merge` would fix this properly.
- `MobileTopBar`'s bell button does nothing.
