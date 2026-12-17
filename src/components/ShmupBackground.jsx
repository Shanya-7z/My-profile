import { useEffect, useRef } from 'react';

// Infinite vertical shmup backdrop: starfield scrolling down, a little
// ship at the bottom firing bullets upward, occasional enemy shapes
// drifting down. Pure canvas, behind all glass so cards refract it.
export default function ShmupBackground({ visitorName = '' }) {
  const ref = useRef(null);
  const nameRef = useRef(visitorName);
  nameRef.current = visitorName;

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0, last = performance.now();
    const DPR = Math.min(window.devicePixelRatio || 1, 2);

    const stars = Array.from({ length: 170 }, () => ({
      x: Math.random(), y: Math.random(),
      s: Math.random() * 2.6 + 1.2, v: Math.random() * 0.5 + 0.12,
      tw: Math.random() * Math.PI * 2,
    }));
    const bullets = [];
    const enemies = [];
    const sparks = [];
    let fireTimer = 0, enemyTimer = 0, t = 0, powerUntil = 0;
    const onPowerup = () => { powerUntil = t + 30; };
    let horror = false;
    const onHorror = () => { horror = true; };
    const offHorror = () => { horror = false; };
    window.addEventListener('horror-on', onHorror);
    window.addEventListener('horror-off', offHorror);
    window.addEventListener('shmup-powerup', onPowerup);

    function resize() {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * DPR; canvas.height = h * DPR;
      canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    const accent = () =>
      getComputedStyle(document.documentElement).getPropertyValue('--md-primary').trim() || '#a78bfa';

    function drawShip(x, y, s, color, flip) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, flip ? -s : s);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, -14); ctx.lineTo(4, -2); ctx.lineTo(13, 8);
      ctx.lineTo(13, 12); ctx.lineTo(4, 8); ctx.lineTo(3, 13);
      ctx.lineTo(-3, 13); ctx.lineTo(-4, 8); ctx.lineTo(-13, 12);
      ctx.lineTo(-13, 8); ctx.lineTo(-4, -2);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.beginPath(); ctx.arc(0, -4, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    function frame(now) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now; t += dt;
      ctx.clearRect(0, 0, w, h);
      {
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, horror ? '#120202' : '#02020a');
        bg.addColorStop(0.55, horror ? '#1a0303' : '#050514');
        bg.addColorStop(1, horror ? '#050000' : '#0a0618');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
      }
      const col = accent();

      // Starfield
      for (const st of stars) {
        st.y += st.v * dt * 0.14;
        if (st.y > 1) { st.y -= 1; st.x = Math.random(); }
        const a = 0.55 + 0.45 * Math.abs(Math.sin(t * 1.6 + st.tw));
        ctx.fillStyle = horror ? `rgba(255,${40 + Math.floor(a * 40)},40,${a})` : `rgba(255,255,255,${a})`;
        ctx.fillRect(st.x * w, st.y * h, st.s, st.s * (1 + st.v * 2.2));
      }

      // Two ships patrol side by side: visitor + Chen 1000. They only
      // rise into view near the page bottom; bullets and stars fill
      // the middle of the page the whole way down.
      const patrolX = w / 2 + Math.sin(t * 0.55) * Math.min(w * 0.26, 210);
      const maxScroll = Math.max(document.documentElement.scrollHeight - h, 1);
      const nearBottom = Math.min(Math.max((window.scrollY / maxScroll - 0.72) / 0.28, 0), 1);
      const baseY = h + 40 - nearBottom * 118;
      const ships = [
        { x: patrolX - 68, y: baseY + Math.sin(t * 2.1) * 5, color: horror ? '#7a0000' : '#2dd4bf',
          label: nameRef.current || 'traveler' },
        { x: patrolX + 68, y: baseY + Math.sin(t * 2.1 + 1.4) * 5, color: col,
          label: horror ? 'HE IS HERE' : 'Chen 1000' },
      ];

      for (const ship of ships) {
        // Engine flame
        const flame = 10 + Math.sin(t * 34 + ship.x) * 4;
        const grad = ctx.createLinearGradient(0, ship.y + 12, 0, ship.y + 12 + flame + 12);
        grad.addColorStop(0, 'rgba(255,214,120,.95)');
        grad.addColorStop(1, 'rgba(255,90,40,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(ship.x - 4, ship.y + 12);
        ctx.lineTo(ship.x + 4, ship.y + 12);
        ctx.lineTo(ship.x, ship.y + 14 + flame + 10);
        ctx.closePath(); ctx.fill();

        ctx.shadowColor = ship.color; ctx.shadowBlur = 14;
        drawShip(ship.x, ship.y, 1.35, ship.color, false);
        ctx.shadowBlur = 0;

        // Name label under the ship, fades in as ships rise
        if (nearBottom > 0.25) {
          ctx.save();
          ctx.globalAlpha = Math.min((nearBottom - 0.25) / 0.5, 1);
          ctx.font = '600 12px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          const tw = ctx.measureText(ship.label).width;
          ctx.fillStyle = 'rgba(10,10,24,.72)';
          ctx.beginPath();
          ctx.roundRect(ship.x - tw / 2 - 8, ship.y + 34, tw + 16, 20, 10);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.fillText(ship.label, ship.x, ship.y + 48);
          ctx.restore();
        }
      }

      // Fire twin bullets from each ship
      fireTimer -= dt;
      if (fireTimer <= 0) {
        const powered = t < powerUntil;
        fireTimer = powered ? 0.07 : 0.16;
        for (const ship of ships) {
          const by = Math.min(ship.y, h + 6);
          bullets.push({ x: ship.x - 9, y: by - 8 }, { x: ship.x + 9, y: by - 8 });
          if (powered) bullets.push({ x: ship.x - 18, y: by - 2 }, { x: ship.x, y: by - 14 }, { x: ship.x + 18, y: by - 2 });
        }
        window.dispatchEvent(new Event('shmup-shoot'));
      }
      ctx.fillStyle = horror ? '#ff2222' : '#ffb300'; ctx.shadowColor = horror ? '#ff0000' : '#ff8f00'; ctx.shadowBlur = 8;
      for (let i = bullets.length - 1; i >= 0; i--) {
        const b = bullets[i];
        b.y -= 620 * dt;
        if (b.y < -20) { bullets.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.roundRect(b.x - 2.4, b.y - 11, 4.8, 17, 2.4);
        ctx.fill();
      }

      ctx.shadowBlur = 0;
      // Enemies drift down, wobbling
      enemyTimer -= dt;
      if (enemyTimer <= 0) {
        enemyTimer = 1.5 + Math.random() * 1.6;
        enemies.push({
          x: 40 + Math.random() * (w - 80), y: -30,
          v: 55 + Math.random() * 55, ph: Math.random() * Math.PI * 2,
          hp: 3,
        });
      }
      for (let i = enemies.length - 1; i >= 0; i--) {
        const e = enemies[i];
        e.y += e.v * dt;
        e.x += Math.sin(t * 2 + e.ph) * 26 * dt;
        if (e.y > h + 40) { enemies.splice(i, 1); continue; }
        drawShip(e.x, e.y, 1.0, 'rgba(244,114,182,.85)', true);
        // Bullet hits
        for (let j = bullets.length - 1; j >= 0; j--) {
          const b = bullets[j];
          if (Math.abs(b.x - e.x) < 15 && Math.abs(b.y - e.y) < 16) {
            bullets.splice(j, 1);
            e.hp -= 1;
            for (let k = 0; k < 6; k++) {
              sparks.push({
                x: b.x, y: b.y,
                vx: (Math.random() - 0.5) * 170, vy: (Math.random() - 0.5) * 170,
                life: 0.35,
              });
            }
            if (e.hp <= 0) {
              for (let k = 0; k < 22; k++) {
                sparks.push({
                  x: e.x, y: e.y,
                  vx: (Math.random() - 0.5) * 300, vy: (Math.random() - 0.5) * 300,
                  life: 0.6,
                });
              }
              enemies.splice(i, 1);
              window.dispatchEvent(new Event('shmup-explode'));
            }
            break;
          }
        }
      }

      // Sparks
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life -= dt;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        s.x += s.vx * dt; s.y += s.vy * dt;
        ctx.fillStyle = `rgba(255,196,86,${Math.min(s.life * 2, 1)})`;
        ctx.fillRect(s.x - 1.5, s.y - 1.5, 3, 3);
      }

      if (!reduced) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} className="shmup-bg" aria-hidden="true" />;
}
