import { useRef, useState } from 'react';
import { Keyboard } from 'lucide-react';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import { names } from '../data/content.js';

export default function Names() {
  const [selected, setSelected] = useState('陳亦謙');
  const chipRefs = useRef([]);

  const moveFocus = (from, delta) => {
    const next = (from + delta + names.length) % names.length;
    chipRefs.current[next]?.focus();
    setSelected(names[next]);
  };

  const onKeyDown = (event, index) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      moveFocus(index, 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      moveFocus(index, -1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      chipRefs.current[0]?.focus();
      setSelected(names[0]);
    } else if (event.key === 'End') {
      event.preventDefault();
      const last = names.length - 1;
      chipRefs.current[last]?.focus();
      setSelected(names[last]);
    }
  };

  return (
    <section className="section" id="names" aria-labelledby="names-title">
      <div className="container">
        <SectionHeading
          kicker="你可以用不同的名字認識我"
          title="Names I Go By"
          subtitle="Different names, one person."
        />
        <Reveal className="names-stage glass-tonal">
          <p className="names-call" id="names-title" aria-live="polite">
            You can call me{' '}
            <span key={selected} className="picked">
              {selected}
            </span>
            .
          </p>

          <div className="names-grid" role="group" aria-label="選擇一個名字">
            {names.map((name, i) => (
              <button
                key={name}
                ref={(el) => {
                  chipRefs.current[i] = el;
                }}
                type="button"
                className="name-chip glass-1"
                aria-pressed={selected === name}
                onClick={() => setSelected(name)}
                onKeyDown={(event) => onKeyDown(event, i)}
              >
                {name}
              </button>
            ))}
          </div>

          <p className="names-hint">
            <Keyboard size={17} aria-hidden="true" />
            點選名字，或用方向鍵切換。每個名字都是我。
          </p>
        </Reveal>
      </div>
    </section>
  );
}
