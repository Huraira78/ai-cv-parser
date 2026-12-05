import { useEffect, useState } from 'react';

/**
 * Runs `load` once when mounted and tracks its result. Pass a stable function (a module-level
 * API call); to load something else, remount the component with a new `key`.
 */
export function useLoad(load) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    load()
      .then((loaded) => active && setData(loaded))
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [load]);

  return { data, setData, loading, error };
}
