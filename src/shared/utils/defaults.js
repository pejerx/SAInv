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
  ticketCode: 'S&R · 25',

  theme: { bg: '#f7f3ed', text: '#34332f', accent: '#b87967' },

  // Files in /public are served from the site root (public/1.png -> /1.png).
  images: ['1', '2', '3', '4', '5', '6'].map((id) => `${import.meta.env.BASE_URL}${id}.png`),

  scheduleDate: 'Monday, December 21, 2026',
  schedule: [
    { time: '11:00 AM', title: 'Guest Arrival', description: 'Welcome, find your seats and enjoy the celebration.' },
    { time: '11:30 AM', title: 'Vow Renewal Ceremony', description: 'A special moment as Sherry and Rexie renew their vows.' },
    { time: '12:00 PM', title: 'Lunch Reception', description: 'A meal shared with family and friends.' },
    { time: '1:30 PM', title: 'Celebration & Memories', description: 'Cake cutting, games, messages and photographs.' },
  ],

  venue: { name: 'Garden of Envy', address: 'Cebu City, Philippines', mapUrl: '' },

  partyTitle: 'Our Wedding Party',
  partyIntro: 'Meet the people who make this celebration even more special.',
  party: [
    { name: 'Add name', text: 'Maid of Honor' },
    { name: 'Add name', text: 'Bridesmaid' },
  ],

  gettingThere: [
    { label: 'Arrival', title: 'Parking', text: 'Please coordinate with the venue for parking assistance.' },
    { label: 'Dress code', title: 'Attire', text: 'Semi-formal attire' },
  ],

  faqTitle: 'Frequently Asked Questions',
  faqIntro: 'Good to know before the big day.',
  faqs: [
    { q: 'What time should I arrive?', a: 'Please arrive by 11:00 AM.' },
    { q: 'Can I bring a guest?', a: 'Please follow the guest count confirmed in your invitation.' },
  ],

  photoShare: {
    title: 'Share your photos',
    text: 'Upload your favorite moments from the celebration to our shared album.',
    linkLabel: 'Open photo album',
    url: '',
  },

  ticket: {
    intro: 'A PERSONAL INVITATION',
    line1: 'You are invited to celebrate',
    line2: '25 Years of Love',
    line3: 'December 21, 2026 · Garden of Envy',
    button: 'Kindly RSVP →',
  },

  story: {
    title: 'Our Story',
    text: 'Twenty-five years of memories, laughter, challenges and love have brought us here. We would be honored to celebrate this milestone with the people who have been part of our journey.',
  },
};

export const defaultRsvp = {
  open: true, title: 'Kindly RSVP', intro: 'Please let us know if you can celebrate with us.', deadlineText: 'Kindly respond before December 10, 2026.',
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
      travel.parking ? { label: 'Arrival', title: 'Parking', text: travel.parking } : null,
      travel.attire ? { label: 'Dress code', title: 'Attire', text: travel.attire } : null,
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
