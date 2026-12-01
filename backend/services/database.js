import { supabase, isSupabaseConfigured } from '../config/supabaseClient.js';
import { defaultContent, defaultRsvp, normalizeContent, normalizeRsvp } from '../../src/shared/utils/defaults.js';

const SETTINGS_KEY = 'silver-wedding-settings-v1';
const GUESTS_KEY = 'silver-wedding-guests-v1';
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const normalizeSettings = (row) => ({ content: normalizeContent(row?.content), rsvp: normalizeRsvp(row?.rsvp) });
const localSettings = () => normalizeSettings(read(SETTINGS_KEY, { content: defaultContent, rsvp: defaultRsvp }));
const emitLocal = (key, value) => window.dispatchEvent(new CustomEvent(`silver:${key}`, { detail: value }));

export const database = {
  async fetchSettings() {
    if (!isSupabaseConfigured) return localSettings();
    const { data, error } = await supabase.from('invitation_settings').select('content,rsvp').eq('id', 1).maybeSingle();
    if (error) throw error;
    return normalizeSettings(data);
  },
  async saveSettings(patch) {
    if (isSupabaseConfigured) {
      // Only the columns in `patch` are written, so saving the invitation never
      // overwrites the RSVP settings (and the other way around).
      const { error } = await supabase.from('invitation_settings').upsert({ id: 1, ...patch, updated_at: new Date().toISOString() });
      if (error) throw error;
      return patch;
    }
    const next = { ...localSettings(), ...patch };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
    emitLocal('settings', next);
    return next;
  },
  subscribeSettings(callback) {
    if (!isSupabaseConfigured) {
      const handler = (event) => callback(normalizeSettings(event.detail));
      window.addEventListener('silver:settings', handler);
      return () => window.removeEventListener('silver:settings', handler);
    }
    const channel = supabase.channel('invitation-settings-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'invitation_settings' }, (payload) => {
        if (payload.new) callback(normalizeSettings(payload.new));
      }).subscribe();
    return () => supabase.removeChannel(channel);
  },
  async addGuest(guest) {
    const row = { ...guest, created_at: guest.created_at || new Date().toISOString() };
    if (isSupabaseConfigured) {
      // Insert only, without reading the row back: guests may add an RSVP but are not allowed
      // to read the guest list (row-level security), so `.select()` here would make it fail.
      const { error } = await supabase.from('guests').insert(row);
      if (error) throw error;
      return row;
    }
    const rows = read(GUESTS_KEY, []);
    const saved = { ...row, id: crypto.randomUUID() };
    localStorage.setItem(GUESTS_KEY, JSON.stringify([saved, ...rows]));
    emitLocal('guests', [saved, ...rows]);
    return saved;
  },
  // Ask the rsvp-confirmation Edge Function to email the guest a confirmation of this RSVP.
  // Never throws: the RSVP is already saved, so a failed email must not look like a failed RSVP.
  async sendRsvpConfirmation(partyId) {
    if (!isSupabaseConfigured || !partyId) return false;
    try {
      const { data, error } = await supabase.functions.invoke('rsvp-confirmation', { body: { party_id: partyId } });
      return !error && Boolean(data?.sent);
    } catch {
      return false;
    }
  },
  // Dashboard only: change one guest. The row is read back so a silent "0 rows changed"
  // (for example an expired sign-in) is reported instead of looking like it worked.
  async updateGuest(id, patch) {
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('guests').update(patch).eq('id', id).select('id');
      if (error) throw error;
      if (!data?.length) throw new Error('This guest could not be updated. Please sign in again and retry.');
      return;
    }
    const rows = read(GUESTS_KEY, []).map((g) => (g.id === id ? { ...g, ...patch } : g));
    localStorage.setItem(GUESTS_KEY, JSON.stringify(rows));
    emitLocal('guests', rows);
  },
  // Dashboard only: permanently remove guests (from the website and the database).
  async deleteGuests(ids) {
    if (!ids.length) return;
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('guests').delete().in('id', ids).select('id');
      if (error) throw error;
      if (!data?.length) throw new Error('Nothing was deleted. Please sign in again and retry.');
      return;
    }
    const rows = read(GUESTS_KEY, []).filter((g) => !ids.includes(g.id));
    localStorage.setItem(GUESTS_KEY, JSON.stringify(rows));
    emitLocal('guests', rows);
  },
  async listGuests() {
    if (!isSupabaseConfigured) return read(GUESTS_KEY, []);
    const { data, error } = await supabase.from('guests').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data || [];
  },
  subscribeGuests(callback) {
    if (!isSupabaseConfigured) {
      const handler = (event) => callback(event.detail);
      window.addEventListener('silver:guests', handler);
      return () => window.removeEventListener('silver:guests', handler);
    }
    const channel = supabase.channel('guest-list-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'guests' }, async () => {
        const { data } = await supabase.from('guests').select('*').order('created_at', { ascending: false });
        callback(data || []);
      }).subscribe();
    return () => supabase.removeChannel(channel);
  },
};
