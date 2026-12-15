import { useEffect, useRef, useState } from 'react';

// Fake Windows XP-style boot screen: black, logo, sliding block
// progress bar, then fades out and the homepage pops in.
export default function BootScreen({ onDone }) {
  const [phase, setPhase] = useState('boot'); // boot -> fade -> gone
  const timers = useRef([]);
  const doneRef = useRef(false);
  const finish = () => { if (!doneRef.current) { doneRef.current = true; onDone?.(); } };
  const skip = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    document.body.style.overflow = '';
    setPhase('gone');
    finish();
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('gone');
      finish();
      return undefined;
    }
    document.body.style.overflow = 'hidden';
    timers.current = [
      setTimeout(() => { setPhase('fade'); finish(); }, 2300),
      setTimeout(() => { setPhase('gone'); document.body.style.overflow = ''; }, 2850),
    ];
    return () => {
      timers.current.forEach(clearTimeout);
      document.body.style.overflow = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === 'gone') return null;

  return (
    <div
      className={`boot-screen${phase === 'fade' ? ' is-fading' : ''}`}
      role="status"
      aria-label="載入中"
      onClick={skip}
    >
      <div className="boot-center">
        <div className="boot-flag" aria-hidden="true">
          <span className="f-r" /><span className="f-g" />
          <span className="f-b" /><span className="f-y" />
        </div>
        <div className="boot-logo">
          <span className="boot-ms">Kris Chen</span>
          <span className="boot-win">Chen<span className="boot-xp">1000</span></span>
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
