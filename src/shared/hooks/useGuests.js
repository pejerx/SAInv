import { useEffect, useState } from 'react';
import { database } from '../../../backend/services/database.js';
export function useGuests() {
  const [guests, setGuests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    database.listGuests().then((rows) => { if (active) setGuests(rows); })
      .catch((e) => { if (active) setError(e.message); }).finally(() => { if (active) setLoading(false); });
    const unsubscribe = database.subscribeGuests((rows) => { if (active) setGuests(rows); });
    return () => { active = false; unsubscribe(); };
  }, []);
  return { guests, loading, error };
}
