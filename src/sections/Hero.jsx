import { useEffect, useRef, useState } from 'react';
import { ArrowDown, AtSign, MessageCircle } from 'lucide-react';
import { profile } from '../data/content.js';

function TypewriterGreeting({ name, active }) {
  const full = `Hello, ${name || 'traveler'}\n    I'm Chen 1000.`;
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!active) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(full.length);
      return undefined;
    }
    setCount(0);
    let i = 0;
    let interval;
    const start = setTimeout(() => {
      interval = setInterval(() => {
        i += 1;
        setCount(i);
        if (i >= full.length) clearInterval(interval);
      }, 55);
    }, 400);
    return () => { clearTimeout(start); clearInterval(interval); };
  }, [active, full]);
  return (
    <p className="hero-greeting" aria-label={full}>
      <span aria-hidden="true">{full.slice(0, count)}</span>
      <span className="type-cursor" aria-hidden="true" />
    </p>
  );
}

export default function Hero({ visitorName = '', active = false }) {
  const words = profile.headline.split(' ');
  const heroRef = useRef(null);

  /* Subtle pointer parallax: shapes drift with the pointer, copy drifts
     against it. Fine pointers only, rAF-batched, disabled for
     reduced-motion. Values are unitless -0.5..0.5; CSS scales them. */
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return undefined;
    if (!window.matchMedia('(pointer: fine)').matches) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    let frame = 0;
    let next = null;
    const onMove = (event) => {
      const rect = el.getBoundingClientRect();
      next = {
        x: (event.clientX - rect.left) / rect.width - 0.5,
        y: (event.clientY - rect.top) / rect.height - 0.5,
      };
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (!next) return;
        el.style.setProperty('--par-x', next.x.toFixed(3));
        el.style.setProperty('--par-y', next.y.toFixed(3));
      });
    };
    const onLeave = () => {
      el.style.setProperty('--par-x', '0');
      el.style.setProperty('--par-y', '0');
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <header className="hero" id="top" ref={heroRef}>
      <div className="hero-shapes" aria-hidden="true">
        <div className="hero-shape hero-shape-arch" />
        <div className="hero-shape hero-shape-blob" />
        <div className="hero-shape hero-shape-ring" />
        <div className="hero-shape hero-shape-dot" />
      </div>

      <div className="container hero-inner">
        <p className="hero-eyebrow hero-fade glass-2" style={{ '--delay': '80ms' }}>
          <span className="dot" aria-hidden="true" />
          {profile.englishName} · {profile.chineseName} · {profile.identifier}
        </p>

        <TypewriterGreeting name={visitorName} active={active} />

        <h1 className="hero-title" aria-label={profile.headline}>
          {words.map((word, i) => (
            <span key={word} className="word" aria-hidden="true">
              <span
                style={{ '--i': i }}
                className={i === words.length - 1 ? 'accent-word' : undefined}
              >
                {word}
                {i < words.length - 1 ? '\u00A0' : ''}
              </span>
            </span>
          ))}
        </h1>

        <p className="hero-subtitle hero-fade" style={{ '--delay': '480ms' }}>
          {profile.subtitle}
        </p>
        <div className="hero-kris hero-fade" style={{ '--delay': '560ms' }}>
          {profile.krisLines.map((line) => (
            <p key={line.join(' ')} className="hero-kris-line glass-2">
              {line.map((word) => (
                <span key={word} className="hero-kris-word">
                  <span className="hero-kris-initial">{word[0]}</span>
                  {word.slice(1)}
                </span>
              ))}
            </p>
          ))}
        </div>
        <p className="hero-intro hero-fade" style={{ '--delay': '600ms' }}>
          {profile.introZh}
        </p>

        <div className="hero-cta hero-fade" style={{ '--delay': '720ms' }}>
          <a className="btn btn-filled" href="#about">
            <ArrowDown size={19} aria-hidden="true" />
            認識我
          </a>
          <a
            className="btn btn-tonal glass-2"
            href={profile.threadsUrl}
            target="_blank"
            rel="noreferrer"
          >
            <AtSign size={19} aria-hidden="true" />
            Threads {profile.threadsHandle}
          </a>
          <a className="btn btn-tonal glass-2" href="#contact">
            <MessageCircle size={19} aria-hidden="true" />
            Discord
          </a>
        </div>
      </div>

      <a className="scroll-hint glass-1" href="#about" aria-label="向下捲動到 About Me">
        Scroll
        <ArrowDown size={18} aria-hidden="true" />
      </a>
    </header>
  );
}
