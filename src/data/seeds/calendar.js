// Extra mock events for the calendar screens. Same shape as `base` in ../events.js.
// Owned by the calendar page; merged into the store by ../events.js.
//
// Figma "Calendar — Desktop" (130:879) marks these days as having events:
// 28 Oct; 1, 5, 7, 11, 13, 14, 17, 19, 21, 22, 24, 26, 28, 29, 30 Nov; 1, 4, 5 Dec.
// Days already covered by ../events.js or ./archive.js are not repeated here.
// The three 29 Nov events make "today" a five-event day ("View all 5 events").
export default [
  {
    id: 'cal-book-fair', title: 'Осенняя книжная ярмарка', date: '2026-10-28', time: '11:00', endTime: '19:00',
    host: 'National Library of Udmurtia', district: 'Oktyabrsky District', location: 'National Library, Oktyabrsky',
    category: 'exhibitions', price: 0, cover: 'meadow',
  },
  {
    id: 'cal-folk-choir', title: 'Udmurt folk choir evening', date: '2026-11-01', time: '18:00', endTime: '20:00',
    host: 'Udmurt Philharmonic', district: 'Oktyabrsky District', location: 'Udmurt Philharmonic, Pushkinskaya St.',
    category: 'concerts', price: 600, cover: 'violet',
  },
  {
    id: 'cal-film-club', title: 'Киноклуб: советская фантастика', date: '2026-11-05', time: '19:30', endTime: '22:00',
    host: 'Kino Club Izhevsk', district: 'Leninsky District', location: 'Cinema “Kolizey”, Leninsky',
    category: 'theatre', price: 250, cover: 'ocean',
  },
  {
    id: 'cal-ceramics', title: 'Ceramics workshop', date: '2026-11-11', time: '12:00', endTime: '14:00',
    host: 'Udmurt Art Museum', district: 'Oktyabrsky District', location: 'Udmurt Art Museum',
    category: 'kids', price: 500, cover: 'afterglow',
  },
  {
    id: 'cal-hockey', title: 'Ижсталь — Торпедо', date: '2026-11-13', time: '19:00', endTime: '21:30',
    host: 'HC Izhstal', district: 'Pervomaysky District', location: 'Izhstal Arena, Pervomaysky',
    category: 'sports', price: 400, cover: 'ocean',
  },
  {
    id: 'cal-museum-night', title: 'Night at the Kalashnikov Museum', date: '2026-11-14', time: '18:00', endTime: '23:00',
    host: 'Kalashnikov Museum', district: 'Oktyabrsky District', location: 'Kalashnikov Museum, Borodina St.',
    category: 'exhibitions', price: 300, cover: 'afterglow',
  },
  {
    id: 'cal-organ', title: 'Вечер органной музыки', date: '2026-11-17', time: '19:00', endTime: '21:00',
    host: 'Udmurt Philharmonic', district: 'Oktyabrsky District', location: 'Udmurt Philharmonic, Pushkinskaya St.',
    category: 'concerts', price: 800, cover: 'violet',
  },
  {
    id: 'cal-puppets', title: 'Puppet theatre: “The Snow Queen”', date: '2026-11-19', time: '11:00', endTime: '12:15',
    host: 'Udmurt Puppet Theatre', district: 'Oktyabrsky District', location: 'Puppet Theatre, Lenina St.',
    category: 'kids', price: 350, cover: 'meadow',
  },
  {
    id: 'cal-ski-race', title: 'Открытие лыжного сезона', date: '2026-11-22', time: '10:00', endTime: '14:00',
    host: 'Izhevsk Ski Federation', district: 'Industrialny District', location: 'Ski base “Izhevsk”, Industrialny',
    category: 'sports', price: 0, cover: 'ocean',
  },
  {
    id: 'cal-history-talk', title: 'Talk: Izhevsk in 1760', date: '2026-11-24', time: '18:30', endTime: '20:00',
    host: 'National Museum of Udmurtia', district: 'Pervomaysky District', location: 'Kommunarov St. 287, Izhevsk',
    category: 'exhibitions', price: 0, cover: 'meadow',
  },
  {
    id: 'cal-chamber', title: 'Chamber orchestra: Tchaikovsky', date: '2026-11-26', time: '19:00', endTime: '21:00',
    host: 'Udmurt Philharmonic', district: 'Oktyabrsky District', location: 'Udmurt Philharmonic, Pushkinskaya St.',
    category: 'concerts', price: 900, cover: 'violet',
  },
  {
    id: 'cal-mothers-day-matinee', title: 'Udmurt Mother’s Day', date: '2026-11-29', time: '12:00', endTime: '14:00',
    host: 'DK Aksion', district: 'Oktyabrsky District', location: 'DK Aksion, Oktyabrsky',
    category: 'concerts', price: 350, cover: 'afterglow',
  },
  {
    id: 'cal-family-paper', title: 'Family paper workshop', date: '2026-11-29', time: '13:00', endTime: '15:00',
    host: 'House of Culture “Vostochny”', district: 'Industrialny District', location: 'House of Culture “Vostochny”',
    category: 'kids', price: 300, cover: 'meadow',
  },
  {
    id: 'cal-song-evening', title: 'Вечер удмуртской песни', date: '2026-11-29', time: '17:00', endTime: '19:00',
    host: 'DK Metallurg', district: 'Leninsky District', location: 'DK Metallurg, Leninsky',
    category: 'concerts', price: 600, cover: 'violet',
  },
]
