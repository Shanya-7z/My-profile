import { useEffect, useRef, useState } from 'react';

// 小彩蛋：
// 1. Konami 密技（↑↑↓↓←→←→BA）→ 星星雨 + 戰機強化
// 2. 鍵盤輸入 pudding / chen1000 → 布丁掉落 / 訊息
// 3. 連點頁尾品牌名 5 次 → 星星雨
const KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];

export default function EasterEggs() {
  const [toast, setToast] = useState('');
  const canvasRef = useRef(null);
  const seqRef = useRef([]);
  const typedRef = useRef('');
  const clicksRef = useRef(0);

  const showToast = (msg) => {
    setToast(msg);
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => setToast(''), 3600);
  };

  const starRain = (emojiRain = false) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.style.display = 'block';
    const parts = Array.from({ length: 140 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.5,
      vy: 1.6 + Math.random() * 3.2,
      vx: -0.6 + Math.random() * 1.2,
      r: 1 + Math.random() * 2.6,
      hue: [190, 210, 280, 320, 45][Math.floor(Math.random() * 5)],
      spin: Math.random() * Math.PI,
    }));
    const start = performance.now();
    const frame = (now) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of parts) {
        p.y += p.vy; p.x += p.vx; p.spin += 0.05;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.spin);
        ctx.fillStyle = `hsla(${p.hue}, 95%, 72%, 0.95)`;
        if (emojiRain) {
          ctx.font = '20px serif';
          ctx.fillText('🍮', -10, 7);
        } else {
          ctx.beginPath();
          for (let i = 0; i < 5; i++) {
            const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
            const px = Math.cos(a) * p.r * 2.2;
            const py = Math.sin(a) * p.r * 2.2;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
      if (now - start < 4200) requestAnimationFrame(frame);
      else { ctx.clearRect(0, 0, canvas.width, canvas.height); canvas.style.display = 'none'; }
    };
    requestAnimationFrame(frame);
  };

  useEffect(() => {
    const onKey = (e) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      seqRef.current = [...seqRef.current, key].slice(-KONAMI.length);
      if (KONAMI.every((k, i) => seqRef.current[i] === k)) {
        seqRef.current = [];
        starRain(false);
        window.dispatchEvent(new Event('shmup-powerup'));
        showToast('密技啟動！戰機火力強化 30 秒');
        return;
      }
      if (/^[a-z0-9]$/i.test(e.key)) {
        typedRef.current = (typedRef.current + e.key.toLowerCase()).slice(-10);
        if (typedRef.current.endsWith('pudding')) {
          typedRef.current = '';
          starRain(true);
          showToast('找到布丁了 🍮');
        } else if (typedRef.current.endsWith('chen1000')) {
          typedRef.current = '';
          starRain(false);
          showToast('Chen 1000 — 你也是機佬嗎？');
        }
      }
    };
    const onClick = (e) => {
      if (e.target.closest && e.target.closest('.footer .brand')) {
        clicksRef.current += 1;
        if (clicksRef.current >= 5) {
          clicksRef.current = 0;
          starRain(false);
          showToast('被你發現了，這是彩蛋');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('click', onClick);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: 'fixed', inset: 0, zIndex: 90, pointerEvents: 'none', display: 'none' }}
      />
      {toast && (
        <div
          role="status"
          style={{
            position: 'fixed', left: '50%', bottom: '96px', transform: 'translateX(-50%)',
            zIndex: 91, padding: '10px 18px', borderRadius: '999px',
            background: 'rgba(16,20,32,0.82)', color: '#e8eef8',
            border: '1px solid rgba(255,255,255,0.22)', backdropFilter: 'blur(12px)',
            fontSize: '14px', whiteSpace: 'nowrap', pointerEvents: 'none',
          }}
        >
          {toast}
        </div>
      )}
    </>
  );
}
