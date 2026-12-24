import { useEffect, useRef } from 'react';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';

// 季節限定 ASCII 壁爐（2026 聖誕）：過了這個時間自動不渲染。
// 之後要移除整個功能，刪掉這個檔案並拿掉 App.jsx 裡的 <AsciiFireplace /> 即可。
const SEASON_END = new Date('2027-01-08T23:59:59+08:00');

const RAMP = ' .:-=+*#%@';
const MAX_HEAT = 36;
const LOG_ROWS = 4;
const LOG_ART = [
  '      __________________      ',
  '   __/  __   __   __   \\__   ',
  '  /  o  \\/  \\_/  \\/  o  \\  ',
  '  \\_____/\\________/\\_____/  ',
];

// 熱度 -> 顏色：暗紅 -> 紅 -> 橙 -> 黃 -> 白
function fireColor(t) {
  const stops = [
    [0.0, [40, 4, 2]],
    [0.25, [140, 20, 4]],
    [0.5, [230, 80, 8]],
    [0.72, [250, 160, 20]],
    [0.9, [255, 220, 110]],
    [1.0, [255, 250, 235]],
  ];
  return gradient(stops, t);
}

// 恐怖模式：幽綠色火焰
function horrorColor(t) {
  const stops = [
    [0.0, [2, 30, 12]],
    [0.3, [6, 90, 40]],
    [0.55, [20, 180, 80]],
    [0.8, [110, 255, 160]],
    [1.0, [230, 255, 240]],
  ];
  return gradient(stops, t);
}

function gradient(stops, t) {
  for (let i = 1; i < stops.length; i += 1) {
    if (t <= stops[i][0]) {
      const [t0, c0] = stops[i - 1];
      const [t1, c1] = stops[i];
      const f = (t - t0) / (t1 - t0 || 1);
      const c = c0.map((v, k) => Math.round(v + (c1[k] - v) * f));
      return `rgb(${c[0]},${c[1]},${c[2]})`;
    }
  }
  const c = stops[stops.length - 1][1];
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export default function AsciiFireplace() {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let cols = 0;
    let rows = 0;
    let heat = new Uint8Array(0);
    let charW = 8;
    let charH = 14;
    let raf = 0;
    let last = 0;
    let visible = false;
    let running = false;

    const setup = () => {
      const width = wrap.clientWidth;
      if (!width) return;
      // 字元格數依容器寬度調整，手機約 44-52 格，桌面上限 96 格
      cols = Math.max(36, Math.min(96, Math.floor(width / 8)));
      rows = Math.max(20, Math.min(30, Math.round(cols * 0.36)));
      charW = width / cols;
      charH = charW * 1.55;
      const height = Math.round(rows * charH);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      heat = new Uint8Array(cols * rows);
    };

    const step = () => {
      // 底部火源：木柴上方一列，熱度隨機跳動
      const srcRow = rows - LOG_ROWS - 1;
      for (let x = 0; x < cols; x += 1) {
        const center = Math.max(0, 1 - Math.abs(x - cols / 2) / (cols * 0.42));
        const base = Math.round(MAX_HEAT * Math.pow(center, 0.7));
        heat[srcRow * cols + x] = Math.max(
          0,
          Math.min(MAX_HEAT, base - Math.floor(Math.random() * 8)),
        );
      }
      // 經典 doom fire：熱往上擴散並隨機衰減、左右飄移
      for (let y = 0; y < srcRow; y += 1) {
        for (let x = 0; x < cols; x += 1) {
          const below = heat[(y + 1) * cols + x];
          const decay = Math.floor(Math.random() * 4.6);
          const drift = Math.floor(Math.random() * 3) - 1;
          const nx = Math.max(0, Math.min(cols - 1, x + drift));
          heat[y * cols + nx] = Math.max(0, below - decay);
        }
      }
    };

    const draw = () => {
      const horror = document.documentElement.classList.contains('horror-on');
      const colorOf = horror ? horrorColor : fireColor;
      const width = cols * charW;
      const height = rows * charH;
      ctx.clearRect(0, 0, width, height);
      // 火光暈
      const glow = ctx.createRadialGradient(
        width / 2, height * 0.92, 10,
        width / 2, height * 0.92, width * 0.55,
      );
      glow.addColorStop(0, horror ? 'rgba(30,220,120,0.20)' : 'rgba(255,120,30,0.22)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      ctx.font = `700 ${Math.round(charH * 0.92)}px "Courier Prime", ui-monospace, monospace`;
      ctx.textBaseline = 'top';
      const fireRows = rows - LOG_ROWS;
      for (let y = 0; y < fireRows; y += 1) {
        for (let x = 0; x < cols; x += 1) {
          const h = heat[y * cols + x];
          if (h <= 1) continue;
          const t = h / MAX_HEAT;
          ctx.fillStyle = colorOf(t);
          ctx.fillText(RAMP[Math.min(RAMP.length - 1, Math.floor(t * RAMP.length))], x * charW, y * charH);
        }
      }
      // ASCII 木柴
      ctx.fillStyle = horror ? '#3f7a55' : '#9a5a33';
      LOG_ART.forEach((line, i) => {
        const startX = Math.max(0, Math.floor((cols - line.length) / 2));
        const y = (fireRows + i) * charH;
        for (let x = 0; x < line.length && startX + x < cols; x += 1) {
          if (line[x] !== ' ') ctx.fillText(line[x], (startX + x) * charW, y);
        }
      });
    };

    const frame = (now) => {
      if (!running) return;
      if (now - last >= 72) { // 約 14 fps
        last = now;
        step();
        draw();
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (running || reduced) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    setup();
    // 先燒幾十步讓火焰成形（reduced-motion 時就停在這一幀）
    for (let i = 0; i < 48; i += 1) step();
    draw();

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        if (visible) start();
        else stop();
      },
      { threshold: 0.05 },
    );
    io.observe(wrap);

    let resizeTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        setup();
        for (let i = 0; i < 48; i += 1) step();
        draw();
      }, 150);
    });
    ro.observe(wrap);

    return () => {
      stop();
      io.disconnect();
      ro.disconnect();
      window.clearTimeout(resizeTimer);
    };
  }, []);

  if (Date.now() > SEASON_END.getTime()) return null;

  return (
    <section className="section" id="fireplace" aria-label="季節限定 ASCII 壁爐">
      <div className="container">
        <SectionHeading
          kicker="季節限定 · SEASONAL"
          title="Merry Christmas."
          subtitle="坐下來烤一下火。這爐 ASCII 火只燒到 1 月 8 日，之後自動熄滅。"
        />
        <Reveal>
          <div
            className="glass-1"
            style={{ borderRadius: '28px', padding: 'clamp(14px, 3vw, 26px)' }}
          >
            <div
              ref={wrapRef}
              style={{
                background: 'radial-gradient(ellipse at 50% 100%, #2a1006 0%, #120806 55%, #0a0505 100%)',
                borderRadius: '18px',
                maxWidth: '780px',
                marginInline: 'auto',
                overflow: 'hidden',
                lineHeight: 0,
              }}
            >
              <canvas
                ref={canvasRef}
                role="img"
                aria-label="ASCII 字元組成的壁爐火焰動畫，底部有木柴"
                style={{ display: 'block', maxWidth: '100%' }}
              />
            </div>
            <p style={{ opacity: 0.7, fontSize: '13px', margin: '14px 4px 2px', textAlign: 'center' }}>
              no better time to sit by the (ASCII) fire
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
