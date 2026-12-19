import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api/axios';

// const { data, loading, error, reload } = useFetch('/courses', { sort: 'popular' })
export default function useFetch(url, params) {
  const [state, setState] = useState({ data: null, loading: !!url, error: '' });
  const key = url + JSON.stringify(params || {});

  const load = useCallback(async () => {
    if (!url) return;
    setState((s) => ({ ...s, loading: true, error: '' }));
    try {
      const { data } = await api.get(url, { params });
      setState({ data, loading: false, error: '' });
    } catch (e) {
      setState({ data: null, loading: false, error: errMsg(e) });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => { load(); }, [load]);
  return { ...state, reload: load };
}
