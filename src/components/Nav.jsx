import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { accents, navItems } from '../data/content.js';
import { useActiveSection } from '../hooks/useScroll.js';

const sectionIds = navItems.map((item) => item.id);

// One set of section links with its own sliding glass lens. Rendered
// twice: inline in the top bar on wide screens, and as a floating
// bottom dock on phones (the other copy is display:none, so assistive
// tech only ever sees one). The dock scrolls sideways; its lens rides
// inside the scrolled content, so it slides exactly like the desktop
// one, and the active item is kept in view as sections change.
function NavLinks({ active, className, keepActiveInView = false }) {
  // The glass lens follows hover/focus while interacting and settles
  // back onto the active section afterwards.
  const [engaged, setEngaged] = useState(null);
  const [lens, setLens] = useState(null); // { x, width, ready }
  const [moving, setMoving] = useState(false);
  const linksRef = useRef(null);
  const linkRefs = useRef(new Map());
  const moveTimer = useRef(0);
  const settleTimer = useRef(0);
  const lastMove = useRef(0);
  const [snap, setSnap] = useState(false);
  const lensRef = useRef(null);
  const measureRef = useRef(null);

  const targetId = engaged ?? active;
  useEffect(() => { setEngaged(null); }, [active]);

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
    // offsetLeft/offsetWidth are layout coordinates inside the strip:
    // immune to container scrolling and link transforms, unlike
    // getBoundingClientRect math.
    const next = { x: el.offsetLeft, width: el.offsetWidth, ready: true };
    if (prev?.ready && (prev.x !== next.x || prev.width !== next.width)) {
      const now = performance.now();
      setSnap(now - lastMove.current < 600);
      lastMove.current = now;
      // Brief squash while travelling sells the liquid stretch.
      setMoving(true);
      window.clearTimeout(moveTimer.current);
      moveTimer.current = window.setTimeout(() => setMoving(false), 260);
      window.clearTimeout(settleTimer.current);
      settleTimer.current = window.setTimeout(() => measureRef.current?.(), 280);
    }
    lensRef.current = next;
    setLens(next);
  }, [targetId]);

  measureRef.current = measure;
  useLayoutEffect(measure, [measure]);

  useEffect(() => {
    const container = linksRef.current;
    if (!container) return undefined;
    const run = () => measureRef.current?.();
    const ro = new ResizeObserver(run);
    ro.observe(container);
    container.addEventListener('scrollend', run);
    window.addEventListener('resize', run);
    document.fonts?.ready.then(run).catch(() => {});
    return () => {
      ro.disconnect();
      container.removeEventListener('scrollend', run);
      window.removeEventListener('resize', run);
    };
  }, []);

  useEffect(() => () => {
    window.clearTimeout(moveTimer.current);
    window.clearTimeout(settleTimer.current);
  }, []);

  // Dock only: when scrolling the page moves the active section, glide
  // the dock sideways so the lens never slides out of sight.
  useEffect(() => {
    if (!keepActiveInView) return;
    const container = linksRef.current;
    const el = linkRefs.current.get(active);
    if (!container || !el || container.scrollWidth <= container.clientWidth) return;
    const left = el.offsetLeft - (container.clientWidth - el.offsetWidth) / 2;
    container.scrollTo({ left, behavior: 'auto' });
  }, [active, keepActiveInView]);

  return (
    <div
      className={className}
      ref={linksRef}
      onMouseLeave={() => setEngaged(null)}
    >
      <span
        className={`nav-lens${lens?.ready ? ' is-ready' : ''}${moving ? ' is-moving' : ''}${snap ? ' is-snap' : ''}`}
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
          onMouseEnter={() => { if (window.matchMedia('(hover: hover)').matches) setEngaged(item.id); }}
          onClick={() => setEngaged(null)}
          onFocus={() => setEngaged(item.id)}
          onBlur={() => setEngaged(null)}
        >
          {item.label}
        </a>
      ))}
    </div>
  );
}

export default function Nav({ theme, accent, onToggleTheme, onAccentChange }) {
  const active = useActiveSection(sectionIds);
  const [paletteOpen, setPaletteOpen] = useState(false);

  return (
    <>
      <div className="nav-wrap">
        <nav className="nav glass-2" aria-label="主要導覽">
          <a className="nav-brand" href="#top" aria-label="回到頂部">
            <span className="nav-brand-mark" aria-hidden="true">K</span>
            <span>Kris Chen</span>
          </a>

          <NavLinks active={active} className="nav-links" />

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


      {/* Phone palette FAB: accent + theme controls tucked into a
          floating glass button at bottom-right, above the dock. */}
      <div className={`palette-fab-wrap${paletteOpen ? ' is-open' : ''}`}>
        {paletteOpen && (
          <div className="palette-panel menu-panel glass-2" role="group" aria-label="選單">
            <nav className="menu-links" aria-label="主要導覽">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`menu-link${active === item.id ? ' is-active' : ''}`}
                  aria-current={active === item.id ? 'true' : undefined}
                  onClick={() => setPaletteOpen(false)}
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="menu-row">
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
                  onClick={() => { onAccentChange(a.id); setPaletteOpen(false); }}
                />
              ))}
            </div>
            <button
              type="button"
              className="icon-btn glass-tonal"
              onClick={() => { onToggleTheme(); setPaletteOpen(false); }}
              aria-label={theme === 'dark' ? '切換為淺色主題' : '切換為深色主題'}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            </div>
          </div>
        )}
        <button
          type="button"
          className="palette-fab glass-2"
          aria-expanded={paletteOpen}
          aria-label="開啟選單"
          onClick={() => setPaletteOpen((v) => !v)}
        >
          {paletteOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </>
  );
}
