import { useEffect } from 'react';

// Site is always black-starfield dark with the iris accent;
// theme/accent customization was removed by request.
export function useTheme() {
  useEffect(() => {
    document.documentElement.dataset.theme = 'dark';
    document.documentElement.dataset.accent = 'iris';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', '#02020a');
  }, []);
  return { theme: 'dark', accent: 'iris', setAccent: () => {}, toggleTheme: () => {} };
}
