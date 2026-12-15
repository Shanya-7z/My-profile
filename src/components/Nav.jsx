import { Moon, Sun } from 'lucide-react';
import { accents, navItems } from '../data/content.js';
import { useActiveSection } from '../hooks/useScroll.js';

const sectionIds = navItems.map((item) => item.id);

export default function Nav({ theme, accent, onToggleTheme, onAccentChange }) {
  const active = useActiveSection(sectionIds);

  return (
    <div className="nav-wrap">
      <nav className="nav glass-2" aria-label="主要導覽">
        <a className="nav-brand" href="#top" aria-label="回到頂部">
          <span className="nav-brand-mark" aria-hidden="true">K</span>
          <span>Kris Chen</span>
        </a>

        <div className="nav-links">
          {navItems.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`nav-link${active === item.id ? ' is-active' : ''}`}
              aria-current={active === item.id ? 'true' : undefined}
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
