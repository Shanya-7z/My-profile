import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { accents, navItems } from '../data/content.js';
import { useActiveSection } from '../hooks/useScroll.js';

const sectionIds = navItems.map((item) => item.id);

export default function Nav({ theme, accent, onToggleTheme, onAccentChange }) {
  const active = useActiveSection(sectionIds);
  // The glass lens follows hover/focus while interacting and settles
  // back onto the active section afterwards.
  const [engaged, setEngaged] = useState(null);
  const [lens, setLens] = useState(null); // { x, width, ready }
  const [moving, setMoving] = useState(false);
  const linksRef = useRef(null);
  const linkRefs = useRef(new Map());
  const moveTimer = useRef(0);
  const lensRef = useRef(null);

  const targetId = engaged ?? active;

  const measure = useCallback(() => {
    const container = linksRef.current;
    const el = linkRefs.current.get(targetId);
    if (!container || !el || el.offsetParent === null) {
      if (lensRef.current?.ready) {
        lensRef.current = { ...lensRef.current, ready: false };
        setLens(lensRef.current);
      }
      return;
    }
    const prev = lensRef.current;
    const next = { x: el.offsetLeft, width: el.offsetWidth, ready: true };
    if (prev?.ready && (prev.x !== next.x || prev.width !== next.width)) {
      // Brief squash while travelling sells the liquid stretch.
      setMoving(true);
      window.clearTimeout(moveTimer.current);
      moveTimer.current = window.setTimeout(() => setMoving(false), 340);
    }
    lensRef.current = next;
    setLens(next);
  }, [targetId]);

  useLayoutEffect(measure, [measure]);

  useEffect(() => {
    const container = linksRef.current;
    if (!container) return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(container);
    window.addEventListener('resize', measure);
    // Webfont swap changes link widths after first paint.
    document.fonts?.ready.then(measure).catch(() => {});
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
      window.clearTimeout(moveTimer.current);
    };
  }, [measure]);

  return (
    <div className="nav-wrap">
      <nav className="nav glass-2" aria-label="主要導覽">
        <a className="nav-brand" href="#top" aria-label="回到頂部">
          <span className="nav-brand-mark" aria-hidden="true">K</span>
          <span>Kris Chen</span>
        </a>

        <div
          className="nav-links"
          ref={linksRef}
          onMouseLeave={() => setEngaged(null)}
        >
          <span
            className={`nav-lens${lens?.ready ? ' is-ready' : ''}${moving ? ' is-moving' : ''}`}
            style={
              lens
                ? { transform: `translateX(${lens.x}px)`, width: `${lens.width}px` }
                : undefined
            }
            aria-hidden="true"
          />
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              ref={(el) => {
                if (el) linkRefs.current.set(item.id, el);
                else linkRefs.current.delete(item.id);
              }}
              className={`nav-link${active === item.id ? ' is-active' : ''}`}
              aria-current={active === item.id ? 'true' : undefined}
              onMouseEnter={() => setEngaged(item.id)}
              onFocus={() => setEngaged(item.id)}
              onBlur={() => setEngaged(null)}
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="nav-actions">
          <div className="accent-picker glass-tonal" role="group" aria-label="主題色">
            {accents.map((a) => (
              <button
                key={a.id}
                type="button"
                className="accent-dot"
                style={{ '--swatch': a.swatch }}
                aria-pressed={accent === a.id}
                aria-label={`主題色 ${a.label}`}
                title={a.label}
                onClick={() => onAccentChange(a.id)}
              />
            ))}
          </div>
          <button
            type="button"
            className="icon-btn glass-tonal"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? '切換為淺色主題' : '切換為深色主題'}
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>
      </nav>
    </div>
  );
}
