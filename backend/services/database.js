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
    const row = { ...guest, created_at: new Date().toISOString() };
    if (isSupabaseConfigured) {
      const { data, error } = await supabase.from('guests').insert(row).select().single();
      if (error) throw error;
      return data;
    }
    const rows = read(GUESTS_KEY, []);
    const saved = { ...row, id: crypto.randomUUID() };
    localStorage.setItem(GUESTS_KEY, JSON.stringify([saved, ...rows]));
    emitLocal('guests', [saved, ...rows]);
    return saved;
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
