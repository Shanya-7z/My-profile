import { useEffect, useState } from 'react';

// Fake Windows XP-style boot screen: black, logo, sliding block
// progress bar, then fades out and the homepage pops in.
export default function BootScreen() {
  const [phase, setPhase] = useState('boot'); // boot -> fade -> gone

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('gone');
      return undefined;
    }
    document.body.style.overflow = 'hidden';
    const t1 = setTimeout(() => setPhase('fade'), 2300);
    const t2 = setTimeout(() => {
      setPhase('gone');
      document.body.style.overflow = '';
    }, 2850);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      document.body.style.overflow = '';
    };
  }, []);

  if (phase === 'gone') return null;

  return (
    <div
      className={`boot-screen${phase === 'fade' ? ' is-fading' : ''}`}
      role="status"
      aria-label="載入中"
      onClick={() => setPhase('gone')}
    >
      <div className="boot-center">
        <div className="boot-flag" aria-hidden="true">
          <span className="f-r" /><span className="f-g" />
          <span className="f-b" /><span className="f-y" />
        </div>
        <div className="boot-logo">
          <span className="boot-ms">Kris Chen</span>
          <span className="boot-win">Windows<span className="boot-xp">XP</span></span>
          <span className="boot-edition">Personal Edition</span>
        </div>
        <div className="boot-bar" aria-hidden="true">
          <div className="boot-blocks">
            <span /><span /><span />
          </div>
        </div>
      </div>
      <div className="boot-footer">
        <span>Copyright © Kris Chen</span>
        <span className="boot-skip">點一下跳過</span>
      </div>
    </div>
  );
}
