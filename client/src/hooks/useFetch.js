import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

/**
 * Fetches data from the given API URL and exposes loading/error state.
 * Re-fetches automatically when `url` changes, or manually via `refetch()`.
 *
 * @param {string} url - API endpoint path (e.g. '/leads', '/dashboard')
 * @returns {{ data, loading, error, refetch }}
 */
const useFetch = (url) => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [counter, setCounter] = useState(0);   // bump to re-trigger effect

  useEffect(() => {
    if (!url) return;

    let cancelled = false;   // prevent state update on unmounted component

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const response = await api.get(url);
        if (!cancelled) setData(response.data);
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data?.message || err.message || 'Something went wrong');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();

    return () => { cancelled = true; };
  }, [url, counter]);

  const refetch = useCallback(() => setCounter((c) => c + 1), []);

  return { data, loading, error, refetch };
};

export default useFetch;
