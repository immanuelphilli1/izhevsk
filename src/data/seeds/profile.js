// Extra mock events for the profile screens. Same shape as `base` in ../events.js.
// Owned by the profile page; merged into the store by ../events.js.
//
// Figma "Profile — Mobile" (165:4615): the "Going" list shows a waitlisted
// jazz night, and the "Hosting" tab / review banner show the user's own
// pending submission. `submittedBy` matches the default store user.
export default [
  {
    id: 'jazz-pushkinskaya', title: 'Jazz on Pushkinskaya', date: '2026-12-04', time: '19:30', endTime: '22:30',
    host: 'Pushkinskaya Jazz Club', district: 'Oktyabrsky District', location: 'Pushkinskaya St. 154, Izhevsk',
    category: 'concerts', price: 700, cover: 'violet', going: true, waitlist: true,
  },
  {
    id: 'standup-open-mic', title: 'Stand-up open mic', date: '2026-12-10', time: '20:00', endTime: '22:00',
    host: 'Alina Belova', district: 'Oktyabrsky District', location: 'Bar “Kosmos”, Pushkinskaya St. 212, Izhevsk',
    category: 'theatre', price: 0, cover: 'afterglow', status: 'pending',
    submittedBy: 'Alina Belova', submittedAt: '2026-11-28T18:20:00.000Z',
  },
]
