// Guests sent in one RSVP share a `party_id`. These helpers group the guest rows into
// one "party" per RSVP: the first guest who was saved is the lead (the person who
// answered), the others are the extra guests shown in the guest list drop-down.

const time = (row) => new Date(row.created_at).getTime() || 0;

// Number of people a guest row stands for. Rows from the older /rsvp form hold a whole
// party in one row (party_size 2, 3, ...), new rows are always one person each.
export const headsOf = (row) => (row.attending ? Math.max(1, Number(row.party_size) || 1) : 0);

export function groupParties(guests) {
  const byKey = new Map();
  const parties = [];
  for (const guest of guests) {
    const key = guest.party_id || guest.id;
    let party = byKey.get(key);
    if (!party) {
      party = { key, members: [] };
      byKey.set(key, party);
      parties.push(party);
    }
    party.members.push(guest);
  }
  for (const party of parties) {
    party.members.sort((a, b) => time(a) - time(b));
    party.lead = party.members[0];
    party.extras = party.members.slice(1);
    party.attending = Boolean(party.lead.attending);
    party.size = party.members.reduce((sum, m) => sum + headsOf(m), 0);
  }
  return parties;
}

// Random id for a new party. crypto.randomUUID only exists on https / localhost, so
// there is a fallback for phones testing the site over a local network address.
export function newPartyId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  const bytes = Array.from({ length: 16 }, () => Math.floor(Math.random() * 256));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}
