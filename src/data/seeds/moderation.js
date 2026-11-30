// Extra mock events for the moderation screens. Same shape as `base` in ../events.js.
// Owned by the moderation page; merged into the store by ../events.js.
//
// Figma "Moderation — Desktop" (133:1533) / "Moderation — Mobile" (163:4172):
// three submissions waiting in the review queue, plus the two rejected
// listings behind the "Rejected · 2" counter.
//
// Extra fields used by the queue:
//   contact      organiser contact shown after the host on desktop
//   flags        warning pills ("Missing cover image")
//   submittedBy  organiser account that sent the listing
//   submittedAt  ISO timestamp; seeded relative to load time so the queue
//                reads "2 hours ago" / "yesterday" as in the design
//   moderationNote  note sent to the organiser on rejection (set by setStatus)

const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000).toISOString()

export default [
  {
    id: 'new-year-fair', title: 'Новогодняя ярмарка на Центральной площади', date: '2026-12-19', time: '11:00', endTime: '18:00',
    host: 'Izhevsk City Fair', contact: '+7 912 000-00-00', district: 'Leninsky District', location: 'Central Square, Izhevsk',
    category: 'exhibitions', price: 0, cover: 'meadow', status: 'pending',
    submittedBy: 'Izhevsk City Fair', submittedAt: hoursAgo(2),
  },
  {
    // Figma shows a start time only ("Fri, 4 Dec · 20:00"), so no endTime.
    id: 'izh-standup-open-mic', title: 'Stand-up open mic', date: '2026-12-04', time: '20:00',
    host: '@izh_standup (Telegram)', district: 'Oktyabrsky District', location: 'Bar “Kalashnikoff”, Pushkinskaya St.',
    category: 'nightlife', price: 0, cover: 'violet', status: 'pending', flags: ['Missing cover image'],
    submittedBy: '@izh_standup', submittedAt: hoursAgo(5),
  },
  {
    id: 'family-ski-race', title: 'Ski race for families', date: '2026-12-06', time: '10:00',
    host: 'Udmurt Ski Federation', district: 'Ustinovsky District', location: 'Karlutsky Park, Izhevsk',
    category: 'sports', price: 0, cover: 'ocean', status: 'pending',
    submittedBy: 'Udmurt Ski Federation', submittedAt: hoursAgo(27),
  },
  {
    id: 'crypto-meetup', title: 'Crypto income masterclass', date: '2026-12-02', time: '18:00', endTime: '20:00',
    host: 'Easy Money Club', district: 'Oktyabrsky District', location: 'Online',
    category: 'exhibitions', price: 2500, cover: 'afterglow', status: 'rejected',
    submittedBy: 'Easy Money Club', submittedAt: hoursAgo(50),
    moderationNote: 'Paid promotion, not a city event.',
  },
  {
    id: 'kazan-food-fest', title: 'Kazan street food festival', date: '2026-12-12', time: '12:00', endTime: '20:00',
    host: 'Volga Food Events', district: '', location: 'Kremlyovskaya St., Kazan',
    category: 'exhibitions', price: 0, cover: 'meadow', status: 'rejected',
    submittedBy: 'Volga Food Events', submittedAt: hoursAgo(74),
    moderationNote: 'The event is in Kazan. We only list events in Izhevsk and Udmurtia.',
  },
]
