import { useEffect, useState } from 'react';

const parseHash = (): { path: string; params: URLSearchParams } => {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [path, query = ''] = raw.split('?');
  return { path: path || '/', params: new URLSearchParams(query) };
};

export const useRoute = () => {
  const [route, setRoute] = useState(parseHash);

  useEffect(() => {
    const onChange = () => setRoute(parseHash());
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);

  return route;
};

export const navigate = (path: string, params?: Record<string, string>) => {
  const query = params ? new URLSearchParams(params).toString() : '';
  window.location.hash = query ? `${path}?${query}` : path;
  window.scrollTo({ top: 0 });
};

export const href = (path: string, params?: Record<string, string>) => {
  const query = params ? new URLSearchParams(params).toString() : '';
  return `#${query ? `${path}?${query}` : path}`;
};
