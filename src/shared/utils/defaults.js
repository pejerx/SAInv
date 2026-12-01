// ---------------------------------------------------------------------------
// Default invitation content.
// The shape below is what the dashboard editor (EditInvitation.jsx) edits and
// what InvitationView.jsx renders.
// ---------------------------------------------------------------------------
export const defaultContent = {
  eyebrow: 'A celebration of love',
  nameOne: 'Sherry',
  nameTwo: 'Rexie',
  subtitle: '25 Years of Love · A Vow Renewal',
  dateLabel: 'December 21, 2026',
  intro: 'Together is a beautiful place to be.',
  ticketCode: 'S & R · 25',

  theme: { bg: '#f7f3ed', text: '#34332f', accent: '#b87967' },

  // Photos live in public/ (public/1.png is served as /1.png).
  images: ['1', '2', '3', '4', '5', '6'].map((id) => `${import.meta.env.BASE_URL}${id}.png`),

  // Which part of each hero photo stays inside its arch (left-right %, top-bottom %), so the
  // couple is centred. Keyed by file name; photos not listed here are centred.
  imageFocus: {
    '1.png': '45% 50%',
    '2.png': '40% 50%',
    '3.png': '56% 50%',
    '4.png': '56% 50%',
    '5.png': '47% 50%',
    '6.png': '2% 50%',
  },

  // Framed portrait of the celebrants shown before the closing; position = which part of the photo stays in the frame.
  couplePhoto: `${import.meta.env.BASE_URL}6.png`,
  couplePhotoPosition: '0% 50%',

  scheduleDate: 'December 21, 2026',
  schedule: [
    { time: '11:00 AM – 11:20 AM', title: 'Guest Arrival & Seating', description: 'Welcome and seating of guests.' },
    { time: '11:20 AM', title: 'Processional & Wedding Vow Renewal', description: 'Entrance of the wedding participants, followed by the renewal of vows, ring exchange, blessing, and declaration.' },
    { time: '12:00 PM', title: 'Lunch', description: 'Enjoy lunch and celebrate with family and friends.' },
    { time: '1:00 PM', title: 'Group Photo Session', description: 'Guests will be called by table for their group photos with the couple.' },
    { time: '1:35 PM', title: 'Anniversary Celebration', description: 'Couple’s anniversary dance and cake-cutting ceremony.' },
    { time: '1:55 PM', title: 'Intermission & Entertainment', description: 'Special song performances and entertainment.' },
    { time: '2:00 PM', title: 'Games & Special Messages', description: 'Fun games, interactive activities, and heartfelt messages from family and friends.' },
    { time: '2:50 PM – 3:00 PM', title: 'Closing & Thank You Message', description: 'A message of gratitude from the couple, followed by the closing remarks.' },
  ],

    // lat / lng = exact map position of the pin (The Gallery, Pope John Paul II Ave).
  venue: {
    name: 'Garden of Envy',
    address: 'The Gallery, Pope John Paul II Avenue, Mabolo, Cebu City',
    mapUrl: '',
    lat: 10.32416,
    lng: 123.90934,
  },

    gettingThere: [
    // "Attire" shows under Event Details; every other entry becomes a card under the map.
    { label: 'Attire', title: 'Semi-Formal Attire', text: '(Peach and Coral)' },
    { label: 'From the city', title: 'Labangon', text: 'Labangon (2 rides): Ride a 09C, 09F, 09G, 10F, 10M, or 11A jeepney heading to Colon Street, E-Mall, or Osmeña Blvd.' },
    // A card whose label/title mentions driving or a car shows the "Get Directions" button (Google Maps).
    { label: 'By private car', title: 'Drive There', text: 'Bringing your own car? Tap below for turn-by-turn directions to the venue on Google Maps.' },
    { label: 'Taxis or rides', title: 'Book your return trip', text: 'Local transport can be limited after the celebration, so arrange your return journey or designated driver in advance.' },
  ],

  // Colour swatches shown under "Attire" in Event Details (what guests can wear).
  attireColors: ['#ffded7', '#fec4b0', '#feb5a2', '#fd9e90', '#fa9486'],

  faqTitle: 'Frequently Asked Questions',
  faqIntro: '',
    faqs: [
    { q: 'What if I can no longer attend after confirming my RSVP?', a: 'We completely understand that unexpected circumstances may arise. Please let us know as soon as possible so we can update our guest arrangements.' },
    { q: 'What time should I arrive?', a: 'Preferably 10 minutes before the program starts, as you will be guided to your seat.' },
    { q: 'What if I have food allergies or dietary restrictions?', a: 'Please let us know in advance if you have any food allergies or special dietary requirements so we can check with the venue regarding possible arrangements.' },
    { q: 'Is there a designated parking area at the venue?', a: 'For guests bringing their own vehicles, we recommend coordinating with the venue regarding available parking spaces and any parking arrangements before the event.' },
  ],

  // Hidden on the invitation until a title or text is filled in.
  photoShare: { title: '', text: '', linkLabel: 'Open photo album', url: '' },

    // Event Details card: line1 = names on top, intro = small line, line2 = big title, line3 = invitation text
  ticket: {
    intro: 'A Special Celebration',
    line1: 'Rexie & Sherry',
    line2: 'You are Invited',
    line3: 'Join us as we celebrate 25 years of love and commitment with a wedding vow renewal and Silver Wedding Anniversary.',
    button: 'Kindly RSVP',
  },

  story: {
    title: 'Our Story',
        text: "Every love story has a beginning, and theirs started when Rexie and Sherry were young neighbors, never knowing that fate had already written something special for them. What began as a simple connection slowly blossomed into a love that would grow stronger with time.\n\nThrough the years, they shared countless memories, celebrated life's happiest moments, and faced challenges that tested their strength and commitment. Like every journey, theirs was not always easy, but every obstacle taught them the value of patience, understanding, and choosing each other every day. Together, they built a life filled with love, laughter, family, and unforgettable memories.\n\nToday, after 25 beautiful years, their story stands as a reminder that true love is not about having a perfect journey, but about walking through life hand in hand, no matter what comes their way. And now, with grateful hearts, they look forward to celebrating not just the years they've shared, but the many more memories still waiting to be made.",
  },
};

export const defaultRsvp = {
  open: true, title: 'Kindly RSVP', intro: 'Please let us know if you can celebrate with us.', deadlineText: 'Kindly respond before December 18, 2026.',
  attendingLabel: 'Joyfully accepts', declineLabel: 'Regretfully declines', submitText: 'Send RSVP',
  successTitle: 'Thank you!', successMessage: 'Your response has been received. We look forward to celebrating with you.',
  closedMessage: 'The RSVP period has closed. Thank you for your understanding.',
  askEmail: true, requireEmail: false, askPhone: false, requirePhone: false, askPartySize: true, maxPartySize: 4,
  askMeal: false, mealOptions: ['Regular', 'Vegetarian'], askDietary: true, askMessage: true,
};

// ---------------------------------------------------------------------------
// Normalizers: whatever is stored (empty '{}' row, older saved shape, partial
// data) is turned into a complete object so the pages never crash.
// ---------------------------------------------------------------------------
const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);

function merge(base, over) {
  if (over === undefined || over === null) return base;
  if (Array.isArray(base)) return Array.isArray(over) ? over : base;
  if (isObject(base)) {
    if (!isObject(over)) return base;
    const out = { ...base };
    for (const key of Object.keys(over)) out[key] = key in base ? merge(base[key], over[key]) : over[key];
    return out;
  }
  return over;
}

// Converts the first version of the content shape (hero / faq / detail objects)
// into the current one, so content already saved in Supabase is not lost.
function fromLegacy(old) {
  const hero = old.hero || {};
  const theme = old.theme || {};
  const travel = old.travel || {};
  const list = (value) => (Array.isArray(value) ? value : []);
  const mapped = {
    eyebrow: hero.eyebrow,
    nameOne: hero.name1,
    nameTwo: hero.name2,
    subtitle: hero.subtitle,
    dateLabel: hero.dateText,
    theme: { bg: theme.bg, text: theme.ink, accent: theme.accent },
    images: old.images,
    venue: old.venue,
    schedule: Array.isArray(old.schedule)
      ? old.schedule.map((i) => ({ time: i.time, title: i.title, description: i.description ?? i.detail ?? '' }))
      : undefined,
    party: Array.isArray(old.party) ? old.party.map((p) => ({ name: p.name, text: p.text ?? p.role ?? '' })) : undefined,
    faqs: Array.isArray(old.faq) ? list(old.faq).map((f) => ({ q: f.question, a: f.answer })) : undefined,
    story: old.story ? { title: old.story.title, text: old.story.body ?? old.story.text } : undefined,
    ticket: old.ticket ? { line2: old.ticket.title, line3: old.ticket.description } : undefined,
  };
  if (travel.parking || travel.attire) {
    mapped.gettingThere = [
      travel.attire ? { label: 'Attire', title: travel.attire, text: '' } : null,
      travel.parking ? { label: 'Parking & Arrival', title: travel.parking, text: '' } : null,
    ].filter(Boolean);
  }
  return mapped;
}

export function normalizeContent(raw) {
  if (!isObject(raw)) return defaultContent;
  const source = isObject(raw.hero) ? fromLegacy(raw) : raw;
  return merge(defaultContent, source);
}

export function normalizeRsvp(raw) {
  return isObject(raw) ? { ...defaultRsvp, ...raw } : defaultRsvp;
}