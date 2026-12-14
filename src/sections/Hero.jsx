import { ArrowDown, AtSign, MessageCircle } from 'lucide-react';
import { profile } from '../data/content.js';

export default function Hero() {
  const words = profile.headline.split(' ');

  return (
    <header className="hero" id="top">
      <div className="hero-shapes" aria-hidden="true">
        <div className="hero-shape hero-shape-arch" />
        <div className="hero-shape hero-shape-blob" />
        <div className="hero-shape hero-shape-ring" />
        <div className="hero-shape hero-shape-dot" />
      </div>

      <div className="container hero-inner">
        <p className="hero-eyebrow hero-fade" style={{ '--delay': '80ms' }}>
          <span className="dot" aria-hidden="true" />
          {profile.englishName} · {profile.chineseName} · {profile.identifier}
        </p>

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
        <p className="hero-intro hero-fade" style={{ '--delay': '600ms' }}>
          {profile.introZh}
        </p>

        <div className="hero-cta hero-fade" style={{ '--delay': '720ms' }}>
          <a className="btn btn-filled" href="#about">
            <ArrowDown size={19} aria-hidden="true" />
            認識我
          </a>
          <a
            className="btn btn-tonal"
            href={profile.threadsUrl}
            target="_blank"
            rel="noreferrer"
          >
            <AtSign size={19} aria-hidden="true" />
            Threads {profile.threadsHandle}
          </a>
          <a className="btn btn-tonal" href="#contact">
            <MessageCircle size={19} aria-hidden="true" />
            Discord
          </a>
        </div>
      </div>

      <a className="scroll-hint" href="#about" aria-label="向下捲動到 About Me">
        Scroll
        <ArrowDown size={18} aria-hidden="true" />
      </a>
    </header>
  );
}
