import { useCallback, useEffect, useMemo, useState } from 'react';
import { database } from '../../../backend/services/database.js';
import { defaultContent, defaultRsvp } from '../utils/defaults.js';
import { InvitationContext } from './invitationContextDefinition.js';
export function InvitationProvider({ children }) {
  const [settings, setSettings] = useState({ content: defaultContent, rsvp: defaultRsvp });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    database.fetchSettings().then((value) => { if (active) setSettings(value); })
      .catch((e) => setError(e.message)).finally(() => { if (active) setLoading(false); });
    const unsubscribe = database.subscribeSettings((value) => { if (active) setSettings(value); });
    return () => { active = false; unsubscribe(); };
  }, []);
  const saveContent = useCallback(async (content) => {
    await database.saveSettings({ content });
    setSettings((current) => ({ ...current, content }));
  }, []);
  const saveRsvp = useCallback(async (rsvp) => {
    await database.saveSettings({ rsvp });
    setSettings((current) => ({ ...current, rsvp }));
  }, []);
  const value = useMemo(() => ({ ...settings, loading, error, saveContent, saveRsvp }), [settings, loading, error, saveContent, saveRsvp]);
  return <InvitationContext.Provider value={value}>{children}</InvitationContext.Provider>;
}
