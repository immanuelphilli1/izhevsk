// Extra mock events for the archive screens. Same shape as `base` in ../events.js.
// Owned by the archive page; merged into the store by ../events.js.
//
// Content from Figma "Archive — Desktop" (131:1043) / "Archive — Mobile" (162:3575).
// Every date is before TODAY (2026-11-29). The design dates "RAM / Грязный
// Рамирес" Sun 29 Nov; it is moved to Sat 28 Nov so it counts as past.
// `kind` is the short label used in the mobile row meta ("· Stand-up").
// 'nightlife' and 'tech' are not in CATEGORIES yet; the archive page maps
// them to "Nightlife & parties" / "Tech & IT".
const venues = { host: 'Izhevsk venues', district: 'Oktyabrsky District', location: 'Oktyabrsky District, Izhevsk' }

export default [
  { id: 'arc-ram', title: 'RAM / Грязный Рамирес', date: '2026-11-28', time: '23:00', endTime: '03:00', ...venues, category: 'nightlife', kind: 'Nightlife', price: 1200, cover: 'afterglow', status: 'approved' },
  { id: 'arc-dirty-standup', title: '«Грязный стендап»', date: '2026-11-28', time: '20:00', endTime: '22:00', ...venues, category: 'nightlife', kind: 'Stand-up', price: 700, cover: 'violet', status: 'approved' },
  { id: 'arc-ak47-tgk', title: 'АК-47 и ТГК', date: '2026-11-27', time: '20:00', endTime: '23:00', ...venues, category: 'concerts', kind: 'Concert', price: 1800, cover: 'ocean', status: 'approved' },
  { id: 'arc-marat-yarullin', title: 'Марат Яруллин', date: '2026-11-21', time: '19:00', endTime: '21:00', ...venues, category: 'concerts', kind: 'Concert', price: 900, cover: 'meadow', status: 'approved' },
  { id: 'arc-sukachev', title: 'Гарик Сукачёв. Юбилейный концерт', date: '2026-11-15', time: '19:00', endTime: '22:00', ...venues, category: 'concerts', kind: 'Concert', price: 2500, cover: 'afterglow', status: 'approved' },
  { id: 'arc-city-hackathon', title: 'Хакатон «Городские сервисы»', date: '2026-11-07', time: '10:00', endTime: '20:00', ...venues, category: 'tech', kind: 'Tech & IT', price: 0, cover: 'ocean', status: 'approved' },
  { id: 'arc-tatar-disco', title: 'Татаро-башкирская дискотека', date: '2026-10-31', time: '22:00', endTime: '04:00', ...venues, category: 'nightlife', kind: 'Nightlife', price: 600, cover: 'violet', status: 'approved' },
  { id: 'arc-znaki', title: 'Znaki: прощальный тур', date: '2026-10-24', time: '19:00', endTime: '22:00', ...venues, category: 'concerts', kind: 'Concert', price: 1500, cover: 'meadow', status: 'approved' },
  { id: 'arc-chizh', title: '«Чиж и Ко»', date: '2026-10-16', time: '19:00', endTime: '21:30', ...venues, category: 'concerts', kind: 'Concert', price: 1700, cover: 'afterglow', status: 'approved' },

  // Earlier months, revealed by "Load earlier months".
  { id: 'arc-city-day-run', title: 'Izhevsk autumn half marathon', date: '2026-09-27', time: '09:00', endTime: '13:00', host: 'Izhevsk Running Club', district: 'Leninsky District', location: 'Central Square, Izhevsk', category: 'sports', kind: 'Sports', price: 0, cover: 'ocean', status: 'approved' },
  { id: 'arc-jazz-open-air', title: 'Jazz open air on the pond', date: '2026-09-12', time: '18:00', endTime: '22:00', host: 'Teatralnaya Jazz Club', district: 'Oktyabrsky District', location: 'Izhevsk Pond Embankment', category: 'concerts', kind: 'Concert', price: 500, cover: 'violet', status: 'approved' },
  { id: 'arc-school-fair', title: 'Back-to-school fair', date: '2026-09-01', time: '10:00', endTime: '16:00', host: 'City of Izhevsk', district: 'Leninsky District', location: 'Central Square, Izhevsk', category: 'kids', kind: 'Family', price: 0, cover: 'meadow', status: 'approved' },
  { id: 'arc-gun-museum-night', title: 'Ночь музеев: Калашников', date: '2026-08-22', time: '18:00', endTime: '23:00', host: 'Kalashnikov Museum', district: 'Oktyabrsky District', location: 'Kalashnikov Museum, Borodina St.', category: 'exhibitions', kind: 'Exhibition', price: 300, cover: 'afterglow', status: 'approved' },
  { id: 'arc-summer-cinema', title: 'Summer cinema in Gorky Park', date: '2026-08-08', time: '21:00', endTime: '23:30', host: 'Gorky Park Izhevsk', district: 'Oktyabrsky District', location: 'Gorky Park, Izhevsk', category: 'theatre', kind: 'Cinema', price: 0, cover: 'ocean', status: 'approved' },
  { id: 'arc-city-day', title: 'День города Ижевска', date: '2026-06-12', time: '12:00', endTime: '23:00', host: 'City of Izhevsk', district: 'Leninsky District', location: 'Central Square, Izhevsk', category: 'concerts', kind: 'Festival', price: 0, cover: 'afterglow', status: 'approved' },
]
