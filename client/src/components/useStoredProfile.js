import { useEffect, useState } from 'react';
import { getProfile } from '../api/profile.js';

/** Loads the signed-in user's saved profile once (null when none is saved yet). */
export function useStoredProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    getProfile()
      .then((loaded) => active && setProfile(loaded))
      .catch((err) => active && setLoadError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  return { profile, setProfile, loading, loadError };
}
