// ─────────────────────────────────────────────────────────────
//  Everything guests read lives here. Edit this file only.
//  Dates use the venue's timezone offset (+05:30 = India).
// ─────────────────────────────────────────────────────────────

export const invite = {
  couple: { first: 'Parushi', second: 'Rishabh' },
  // The beagle's name, on the gold tag on its collar.
  dogName: 'Mojo',
  timeZone: 'Asia/Kolkata',

  // Background music, from public/v1/music. Licence details are in CREDITS.md there,
  // and this recording needs its credit line kept. Leave music empty for silence.
  // Named without an extension: phones on lower tiers get the smaller -lo.mp3 file.
  music: 'music/vivaldi-spring',
  musicCredit: '',

  // Envelope + card wording
  envelopeLine: "You're invited",
  cardIntro: 'Together with their families',
  cardOutro: 'are getting married',

  // Hero line under the names (optional), and the closing note
  heroLine: '',
  closingTitle: 'See you there',
  closingNote: "We can't wait to celebrate with you.",

  // The printed invitation (the PDFs): one page, worded like a traditional card.
  card: {
    hosts: 'Smt. Sunita Goel & Sh. Sanjay Goel',
    request: 'Request your gracious presence at the wedding of their daughter',
    bride: 'Parushi',
    brideFamily: '(Grand D/o Late Smt. Kusum Lata & Late Sh. Purshotam Das Goel)',
    groom: 'Rishabh',
    groomFamily: '(S/o Smt. Laxmi Mishra & Sh. Shashindra Kumar)',
    compliments: 'Goel Family',
    rsvp: { names: 'Sanjay Goel & Ravi Goel', phones: ['9811196011', '9313802095'], place: 'Gigraj Ravi Kumar, Delhi' },
  },

  // The hint at the foot of the opening screen: one line for mice, one for touch screens.
  scrollCue: { mouse: 'Scroll to see the events', touch: 'Swipe up to see the events' },

  // One entry per celebration, in order. The `id` picks the 3D scene, colours and card
  // art (haldi, bhaat, mehendi, wedding, reception), so keep those as they are.
  //   start     when it begins, with the venue's offset (+05:30 is India)
  //   end       optional. Without it the card says "6:00 PM onwards", and calendars get
  //             a four hour slot
  //   tagline   optional line under the title; dress is the "Wear" line
  //   venue, address, near   shown on the card; near is an optional landmark
  //   area      a short locality for the printed invitation ("GT Karnal Road, New Delhi")
  //   maps      optional exact Google Maps link (a dropped pin). Empty searches Google
  //             Maps for "venue, address"
  //   sky       optional: the 3D sky follows the start time (morning blue to night
  //             indigo). Pick one by hand as an hour (sky: 19.5) or a name: morning,
  //             afternoon, golden, sunset, dusk, night
  // The countdown runs to the event flagged `main: true`.
  events: [
    {
      id: 'haldi',
      title: 'Lagan & Haldaat',
      tagline: 'Lagan, Haldaat, Chaak and Manda',
      start: '2027-02-08T10:30:00+05:30',
      end: '2027-02-08T15:00:00+05:30',
      venue: 'The Anand Vilas by Cherish',
      address: 'Ashok Vihar, Delhi',
      area: 'Ashok Vihar, Delhi',
      maps: '',
      dress: 'Sunny yellows',
    },
    {
      id: 'bhaat',
      title: 'Bhaat',
      tagline: 'An evening of blessings and gifts',
      start: '2027-02-08T19:00:00+05:30',
      venue: 'The Anand Vilas by Cherish',
      address: 'Ashok Vihar, Delhi',
      area: 'Ashok Vihar, Delhi',
      maps: '',
      dress: 'Festive traditional',
    },
    {
      id: 'mehendi',
      title: 'Mehendi & Sangeet',
      tagline: 'Henna, music and dancing',
      start: '2027-02-09T18:00:00+05:30',
      venue: 'Vardaan by Sandoz',
      address: 'Dilli Haat, Netaji Subhash Place, Pitampura, Delhi 110034',
      area: 'Pitampura, Delhi',
      near: 'Near Guru Gobind Singh College',
      maps: '',
      dress: 'Bright and festive',
    },
    {
      id: 'wedding',
      title: 'Wedding',
      tagline: '',
      start: '2027-02-10T17:30:00+05:30',
      venue: 'City Park Green Resort',
      address: 'Palla Bhaktawar Pur Road, Bakoli, G.T. Karnal Road (NH-1), New Delhi 110039',
      area: 'GT Karnal Road, New Delhi',
      maps: '',
      dress: 'Traditional finery',
      main: true,
    },
    {
      id: 'reception',
      title: 'Reception',
      tagline: 'Dinner and celebrations',
      start: '2027-02-10T20:00:00+05:30',
      venue: 'City Park Green Resort',
      address: 'Palla Bhaktawar Pur Road, Bakoli, G.T. Karnal Road (NH-1), New Delhi 110039',
      area: 'GT Karnal Road, New Delhi',
      maps: '',
      dress: 'Traditional finery',
    },
  ],
};

// ─────────────────────────────────────────────────────────────
//  Guest versions: each route (/v1/ to /v5/) shows only the events listed for it.
//  The share page and PDFs pick one with ?v=v3. Any other page shows every event.
// ─────────────────────────────────────────────────────────────
export const versions = {
  v1: ['haldi', 'bhaat', 'mehendi', 'wedding', 'reception'],
  v2: ['bhaat', 'mehendi', 'wedding', 'reception'],
  v3: ['mehendi', 'wedding', 'reception'],
  v4: ['haldi', 'bhaat', 'wedding', 'reception'],
  v5: ['reception'],
};

// A version can show an event under another name; everything else about it stays the same.
export const renamed = {
  v5: { reception: 'Wedding' },
};

export const version = (() => {
  if (typeof location === 'undefined') return null;
  const asked = new URLSearchParams(location.search).get('v') ?? location.pathname.match(/\/(v\d+)\//)?.[1];
  return versions[asked] ? asked : null;
})();
if (version) {
  invite.events = invite.events
    .filter((e) => versions[version].includes(e.id))
    .map((e) => (renamed[version]?.[e.id] ? { ...e, title: renamed[version][e.id] } : e));
}
