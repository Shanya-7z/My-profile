import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, Smartphone, Star, X } from 'lucide-react';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import { useSpotlight } from '../components/Spotlight.jsx';
import { mergePointerHandlers, useTilt } from '../hooks/useTilt.js';
import { phoneJourney, phones } from '../data/phones.js';

const roleLabel = {
  primary: '主力機 · Primary Phone',
  recent: '近期使用 · Recently Owned',
  history: '探索歷程 · Phone History',
};

// phone.image is a path like 'images/phones/poco-f8-ultra.jpg'; the actual
// image data lives in a lazily-loaded chunk (src/data/phoneImages.js) as
// data URIs, keyed by basename. Until that chunk loads, src is undefined
// and the placeholder below renders inside the fixed-height media boxes.
function resolveImageSrc(phone, images) {
  if (!phone.image || !images) return undefined;
  return images[phone.image.split('/').pop()];
}

function PhoneImage({ phone, images, className }) {
  const [failed, setFailed] = useState(false);
  const src = resolveImageSrc(phone, images);
  if (!src || failed) {
    return (
      <span className="phone-noimage">
        <Smartphone size={40} aria-hidden="true" />
        {phone.name}
      </span>
    );
  }
  return (
    <img
      className={className}
      src={src}
      alt={`${phone.name} 產品圖`}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

function SpecChips({ phone }) {
  return (
    <ul className="phone-spec-chips">
      {phone.highlights.map((h) => (
        <li key={h} className="glass-tonal">{h}</li>
      ))}
    </ul>
  );
}

function PhoneDialog({ phone, images, onClose, onPrev, onNext }) {
  const src = resolveImageSrc(phone, images);
  const [zoomed, setZoomed] = useState(false);
  const closeRef = useRef(null);
  const dialogRef = useRef(null);

  useEffect(() => {
    setZoomed(false);
  }, [phone.id]);

  useEffect(() => {
    closeRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'Tab') {
        const focusables = dialogRef.current?.querySelectorAll(
          'button, [href], input, [tabindex]:not([tabindex="-1"])',
        );
        if (!focusables?.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
    };
  }, [onClose, onPrev, onNext]);

  return (
    <div
      className="phone-dialog-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="phone-dialog glass-3"
        role="dialog"
        aria-modal="true"
        aria-label={`${phone.name} 詳細規格`}
      >
        <div className="phone-dialog-grid">
          <div className="phone-dialog-media">
            <button
              ref={closeRef}
              type="button"
              className="phone-dialog-close glass-tonal"
              onClick={onClose}
              aria-label="關閉詳細規格"
            >
              <X size={20} aria-hidden="true" />
            </button>
            {src ? (
              <img
                src={src}
                alt={`${phone.name} 產品圖，點擊放大`}
                className={zoomed ? 'is-zoomed' : ''}
                onClick={() => setZoomed((z) => !z)}
              />
            ) : (
              <span className="phone-noimage">
                <Smartphone size={56} aria-hidden="true" />
                {phone.name}
              </span>
            )}
          </div>

          <div className="phone-dialog-body">
            <span className="phone-brand">{phone.brand}</span>
            <h3>{phone.name}</h3>
            <span className="phone-dialog-role glass-tonal">{roleLabel[phone.role]}</span>

            {phone.story ? <p className="phone-story">{phone.story}</p> : null}

            <table className="phone-spec-table">
              <tbody>
                {phone.specs.map(([label, value]) => (
                  <tr key={label}>
                    <th scope="row">{label}</th>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {phone.note ? <p className="phone-dialog-note">{phone.note}</p> : null}

            <div className="phone-dialog-nav">
              <button type="button" className="glass-tonal" onClick={onPrev} aria-label="上一支手機">
                <ChevronLeft size={17} aria-hidden="true" />
                上一支
              </button>
              <button type="button" className="glass-tonal" onClick={onNext} aria-label="下一支手機">
                下一支
                <ChevronRight size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeaturedPhone({ phone, images, onOpen }) {
  const spotlight = useSpotlight();
  const tilt = useTilt({ max: 4, touchMax: 3, lift: -2 });
  return (
    <div
      className="phone-featured glass-3 spotlight tilt"
      {...mergePointerHandlers(spotlight, tilt)}
    >
      <div className="phone-featured-media">
        <PhoneImage phone={phone} images={images} />
      </div>
      <div className="phone-featured-body">
        <span className="phone-badge">
          <Star size={14} aria-hidden="true" />
          主力機 · Primary Phone
        </span>
        <h3>{phone.name}</h3>
        <p>{phone.blurb}</p>
        <SpecChips phone={phone} />
        <button
          type="button"
          className="phone-detail-btn"
          onClick={(e) => onOpen(phone, e)}
        >
          查看完整規格
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

function RecentPhoneCard({ phone, images, tone, onOpen }) {
  const spotlight = useSpotlight();
  const tilt = useTilt({ max: 6, lift: -4 });
  return (
    <button
      type="button"
      className={`phone-recent-card spotlight glass-2 tilt tone-${tone}`}
      {...mergePointerHandlers(spotlight, tilt)}
      onClick={(e) => onOpen(phone, e)}
      aria-label={`查看 ${phone.name} 詳細規格`}
    >
      <span className="phone-recent-media">
        <PhoneImage phone={phone} images={images} />
      </span>
      <span>
        <span className="phone-badge">近期使用 · Recent</span>
        <h3>{phone.name}</h3>
        <span className="phone-meta">{phone.highlights.join(' · ')}</span>
      </span>
    </button>
  );
}

function HistoryPhoneCard({ phone, images, onOpen }) {
  const tilt = useTilt({ max: 7, lift: -4 });
  return (
    <button
      type="button"
      className="phone-card glass-tonal tilt"
      {...tilt}
      onClick={(e) => onOpen(phone, e)}
      aria-label={`查看 ${phone.name} 詳細規格`}
    >
      <span className="phone-card-media">
        <PhoneImage phone={phone} images={images} />
      </span>
      <span className="phone-brand">{phone.brand}</span>
      <h4>{phone.name}</h4>
      {phone.story ? <span className="phone-card-story">{phone.story}</span> : null}
      <span className="phone-meta">{phone.highlights.slice(0, 2).join(' · ')}</span>
      <span className="phone-year">
        {phone.releaseYear} · {phone.platform}
        {phone.role === 'primary' ? ' · 主力機' : ''}
        {phone.role === 'recent' ? ' · 近期' : ''}
      </span>
    </button>
  );
}

export default function PhoneJourney() {
  const [query, setQuery] = useState('');
  const [brand, setBrand] = useState('All');
  const [platform, setPlatform] = useState('All');
  const [selectedId, setSelectedId] = useState(null);
  const [images, setImages] = useState(null);
  const lastTriggerRef = useRef(null);
  const sectionRef = useRef(null);

  // Load the embedded phone images (data URIs, ~900 KB chunk) only when
  // this section approaches the viewport, so they don't weigh down the
  // initial page load. Placeholders show until the chunk arrives.
  useEffect(() => {
    let cancelled = false;
    const load = () => {
      import('../data/phoneImages.js')
        .then((mod) => {
          if (!cancelled) setImages(mod.phoneImages);
        })
        .catch(() => {
          // Keep placeholders if the chunk fails to load.
        });
    };
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      load();
      return () => {
        cancelled = true;
      };
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          observer.disconnect();
          load();
        }
      },
      { rootMargin: '600px 0px' },
    );
    observer.observe(el);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, []);

  const brands = useMemo(
    () => ['All', ...Array.from(new Set(phones.map((p) => p.brand)))],
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return phones.filter((p) => {
      if (brand !== 'All' && p.brand !== brand) return false;
      if (platform !== 'All' && p.platform !== platform) return false;
      if (q && !`${p.brand} ${p.name}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [query, brand, platform]);

  const isFiltering = query.trim() !== '' || brand !== 'All' || platform !== 'All';
  const featured = phones.find((p) => p.role === 'primary');
  const recent = phones.filter((p) => p.role === 'recent');
  const history = filtered.filter((p) => p.role === 'history');
  const gallery = isFiltering ? filtered : history;

  const selectedIndex = filtered.findIndex((p) => p.id === selectedId);
  const selected =
    selectedIndex >= 0 ? filtered[selectedIndex] : phones.find((p) => p.id === selectedId);

  const openPhone = (phone, event) => {
    lastTriggerRef.current = event?.currentTarget ?? null;
    setSelectedId(phone.id);
  };

  const closePhone = () => {
    setSelectedId(null);
    lastTriggerRef.current?.focus?.();
  };

  const stepPhone = (dir) => {
    const list = filtered.length ? filtered : phones;
    const idx = list.findIndex((p) => p.id === selectedId);
    const next = list[(idx + dir + list.length) % list.length];
    setSelectedId(next.id);
  };

  return (
    <section ref={sectionRef} id="phones" className="section container" aria-label="My Phone Journey">
      <SectionHeading
        kicker={phoneJourney.kicker}
        title={phoneJourney.title}
        subtitle={`${phoneJourney.subtitle} ${phoneJourney.subtitleZh}`}
      />

      <Reveal className="phones-toolbar">
        <div className="phones-search">
          <Search size={18} aria-hidden="true" />
          <input
            className="glass-1"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜尋型號，例如 POCO、Xperia…"
            aria-label="搜尋手機型號"
          />
        </div>
        <div className="phones-filters" role="group" aria-label="依平台篩選">
          {['All', 'Android', 'iOS'].map((pf) => (
            <button
              key={pf}
              type="button"
              className="phone-filter-chip glass-1"
              aria-pressed={platform === pf}
              onClick={() => setPlatform(pf)}
            >
              {pf === 'All' ? '全部平台' : pf}
            </button>
          ))}
        </div>
        <div className="phones-filters" role="group" aria-label="依品牌篩選">
          {brands.map((b) => (
            <button
              key={b}
              type="button"
              className="phone-filter-chip glass-1"
              aria-pressed={brand === b}
              onClick={() => setBrand(b)}
            >
              {b === 'All' ? '全部品牌' : b}
            </button>
          ))}
        </div>
        <span className="phones-count" aria-live="polite">
          {filtered.length} / {phones.length} 支
        </span>
      </Reveal>

      {!isFiltering && featured ? (
        <>
          <Reveal>
            <FeaturedPhone phone={featured} images={images} onOpen={openPhone} />
          </Reveal>

          <div className="phones-recent">
            {recent.map((phone, i) => (
              <Reveal key={phone.id} delay={i * 90}>
                <RecentPhoneCard
                  phone={phone}
                  images={images}
                  tone={i % 2 === 0 ? 'secondary' : 'tertiary'}
                  onOpen={openPhone}
                />
              </Reveal>
            ))}
          </div>
        </>
      ) : null}

      <Reveal className="phones-subhead">
        <h3>{isFiltering ? '篩選結果' : 'Phone History'}</h3>
        <span>{isFiltering ? '符合條件的裝置' : '一路走來的探索歷程'}</span>
      </Reveal>

      {gallery.length ? (
        <div className="phones-grid">
          {gallery.map((phone, i) => (
            <Reveal key={phone.id} delay={(i % 5) * 70}>
              <HistoryPhoneCard phone={phone} images={images} onOpen={openPhone} />
            </Reveal>
          ))}
        </div>
      ) : (
        <p className="phones-empty glass-1">沒有符合條件的手機，換個關鍵字或篩選試試。</p>
      )}

      {selected ? (
        <PhoneDialog
          phone={selected}
          images={images}
          onClose={closePhone}
          onPrev={() => stepPhone(-1)}
          onNext={() => stepPhone(1)}
        />
      ) : null}
    </section>
  );
}
