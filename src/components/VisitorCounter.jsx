import { useEffect, useState } from 'react';

// Data Wing-style visitor counter in the footer.
export default function VisitorCounter() {
  const [count, setCount] = useState(null);

  useEffect(() => {
    const key = 'chen1000_profile_visits_2026';
    const counted = sessionStorage.getItem('kris-counted');
    const url = `https://countapi.mileshilliard.com/api/v1/${counted ? 'get' : 'hit'}/${key}`;
    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        if (typeof d.value === 'number') {
          setCount(d.value);
          sessionStorage.setItem('kris-counted', '1');
        }
      })
      .catch(() => {});
  }, []);

  if (count === null) return null;
  return (
    <p className="visitor-counter">
      已經有 <strong>{count.toLocaleString()}</strong> 個人看過我的自介了
      <span className="kaomoji" aria-hidden="true">(◕ᴗ◕✿)</span>
    </p>
  );
}
