import { useCallback, useEffect, useState } from 'react';
import { api } from './api.js';

// Loads a list from the API and gives a helper for actions that change it
export default function useData(path) {
  const [data, setData] = useState([]);
  const [error, setError] = useState('');

  const reload = useCallback(
    () => api(path).then(setData).catch((err) => setError(err.message)),
    [path]
  );

  useEffect(() => {
    reload();
  }, [reload]);

  const send = async (url, method, body) => {
    setError('');
    try {
      const result = await api(url, method, body);
      await reload();
      return result;
    } catch (err) {
      setError(err.message);
      return null;
    }
  };

  return { data, error, send };
}
