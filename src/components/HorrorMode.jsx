import { useEffect, useRef, useState } from 'react';

// 隱藏恐怖模式（主動觸發才啟動）：
// 觸發：鍵盤輸入 horror，或長按頁尾品牌名 1.5 秒。
// 流程：音樂變調事件 → 畫面 Glitch → XP Horror 風格錯誤視窗與紅色氛圍。
// 隨時可按右下角「離開」或 Esc 退出，絕不自動觸發。
const MESSAGES = [
  ['系統警告', '偵測到未知的程序正在執行…'],
  ['ChenOS', '你的訪客名字已被記錄。'],
  ['錯誤', '檔案「正常.exe」已停止回應。'],
  ['警告', '不要回頭看。'],
  ['系統', '他知道你進來了。'],
  ['錯誤 0x0000DEAD', '桌面正在被改寫…'],
];

export default function HorrorMode() {
  const [stage, setStage] = useState(0); // 0 off, 1 glitch, 2 horror
  const [windows, setWindows] = useState([]);
  const [devicePopup, setDevicePopup] = useState(false);
  const [cancelPos, setCancelPos] = useState({ x: 58, y: 68 });
  const [agreeCount, setAgreeCount] = useState(0);
  const [scare, setScare] = useState(false);
  const [scareVariant, setScareVariant] = useState(0);
  const [antiPiracy, setAntiPiracy] = useState(false);
  const [serial, setSerial] = useState('');
  const [serialError, setSerialError] = useState('');
  const [serialAttempts, setSerialAttempts] = useState(0);
  const [bsod, setBsod] = useState(false);
  const [bsodPct, setBsodPct] = useState(0);
  const [denied, setDenied] = useState(false);
  const typedRef = useRef('');
  const timersRef = useRef([]);

  const exit = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setStage(0);
    setWindows([]);
    setDevicePopup(false);
    setAgreeCount(0);
    setScare(false);
    setAntiPiracy(false);
    setSerialAttempts(0);
    setBsod(false);
    setDenied(false);
    setSerial('');
    setSerialError('');
    document.documentElement.classList.remove('horror-on');
    window.dispatchEvent(new Event('horror-off'));
  };

  const start = () => {
    if (stage !== 0) return;
    setStage(1);
    document.documentElement.classList.add('horror-on');
    window.dispatchEvent(new Event('horror-on'));
    timersRef.current.push(setTimeout(() => {
      setStage(2);
      MESSAGES.forEach((m, i) => {
        timersRef.current.push(setTimeout(() => {
          setWindows((w) => [...w, {
            id: i, title: m[0], body: m[1],
            x: 6 + (i * 13) % 55, y: 10 + (i * 11) % 48,
          }]);
        }, i * 900));
      });
    }, 2600));
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && stage !== 0) { exit(); return; }
      if (/^[a-z]$/i.test(e.key)) {
        typedRef.current = (typedRef.current + e.key.toLowerCase()).slice(-6);
        if (typedRef.current.endsWith('horror')) { typedRef.current = ''; start(); }
      }
    };
    let pressTimer = null;
    const onDown = (e) => {
      if (e.target.closest && e.target.closest('.footer .brand')) {
        pressTimer = setTimeout(start, 1500);
      }
    };
    const onUp = () => { if (pressTimer) clearTimeout(pressTimer); };
    window.addEventListener('keydown', onKey);
    const onPrompt = () => { if (stage === 0) setDevicePopup(true); };
    window.addEventListener('horror-prompt', onPrompt);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('horror-prompt', onPrompt);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  });

  useEffect(() => {
    if (stage !== 2) return undefined;
    const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@$?!/\\|<>*+=~^';
    const nodes = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.textContent.trim().length > 1 && !node.parentElement.closest('.horror-layer')) nodes.push({ node, orig: node.textContent });
    }
    const scramble = () => {
      for (const item of nodes) {
        if (Math.random() < 0.45) continue;
        item.node.textContent = item.orig.split('').map((ch) => {
          if (ch === ' ' || ch === '\n') return ch;
          return Math.random() < 0.55
            ? GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
            : ch.toUpperCase();
        }).join('');
      }
    };
    scramble();
    const id = setInterval(scramble, 140);
    const horrorSvg = (variant) => {
      const eyes = variant === 1
        ? '<ellipse cx="160" cy="170" rx="26" ry="42" fill="#000"/><ellipse cx="240" cy="170" rx="26" ry="42" fill="#000"/>'
        : '<ellipse cx="160" cy="170" rx="26" ry="42" fill="#000"/><ellipse cx="240" cy="170" rx="26" ry="42" fill="#000"/><circle cx="160" cy="170" r="7" fill="#f00"/><circle cx="240" cy="170" r="7" fill="#f00"/>';
      const mouth = variant === 2
        ? '<ellipse cx="200" cy="300" rx="58" ry="84" fill="#000"/>'
        : '<ellipse cx="200" cy="295" rx="38" ry="62" fill="#000"/>';
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="420"><rect width="400" height="420" fill="#050505"/><ellipse cx="200" cy="210" rx="128" ry="178" fill="#111114" stroke="#3a0000" stroke-width="5"/>${eyes}${mouth}</svg>`;
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    };
    const imgs = Array.from(document.querySelectorAll('body img')).map((img, i) => ({ img, orig: img.src, variant: i % 3 }));
    for (const item of imgs) item.img.src = horrorSvg(item.variant);
    return () => {
      clearInterval(id);
      for (const item of nodes) item.node.textContent = item.orig;
      for (const item of imgs) item.img.src = item.orig;
    };
  }, [stage]);

  useEffect(() => {
    if (stage !== 2) return undefined;
    let alive = true;
    let timer;
    const loop = () => {
      timer = setTimeout(() => {
        if (!alive) return;
        setScareVariant(Math.floor(Math.random() * 3));
        setScare(true);
        window.dispatchEvent(new Event('horror-scare'));
        setTimeout(() => alive && setScare(false), 320);
        loop();
      }, 16000 + Math.random() * 18000);
    };
    loop();
    return () => { alive = false; clearTimeout(timer); };
  }, [stage]);

  useEffect(() => {
    document.documentElement.classList.toggle('overlay-on', bsod || antiPiracy);
  }, [bsod, antiPiracy]);
  useEffect(() => {
    if (!bsod) return undefined;
    setBsodPct(0);
    const id = setInterval(() => {
      setBsodPct((v) => {
        const next = v + Math.floor(Math.random() * 9) + 3;
        if (next >= 100) { clearInterval(id); return 100; }
        return next;
      });
    }, 420);
    return () => clearInterval(id);
  }, [bsod]);

  const deviceName = (() => {
    const ua = navigator.userAgent || '';
    const m = ua.match(/;\s*([^;)]+?)\s+Build\//) || ua.match(/\(([^;)]+);/);
    if (/Android/i.test(ua)) return m ? m[1].trim() : 'Android 裝置';
    if (/iPhone/i.test(ua)) return 'iPhone';
    if (/Windows/i.test(ua)) return 'Windows 電腦';
    if (/Macintosh/i.test(ua)) return 'Mac';
    return '未知裝置';
  })();

  const dodgeCancel = () => {
    setCancelPos({ x: 4 + Math.random() * 68, y: 8 + Math.random() * 76 });
  };

  useEffect(() => {
    if (stage !== 2 || antiPiracy || bsod) return undefined;
    const onClick = (e) => {
      const el = e.target.closest && e.target.closest('a, button');
      if (!el || el.closest('.horror-layer')) return;
      e.preventDefault();
      e.stopPropagation();
      setDenied(true);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [stage, antiPiracy, bsod]);

  if (stage === 0 && !devicePopup) return null;

  return (
    <div className={`horror-layer stage-${stage}`} aria-hidden="false" style={bsod ? { animation: 'none', background: '#0078d7' } : undefined}>
      <style>{`
        .horror-layer{position:fixed;inset:0;z-index:95;pointer-events:none;overflow:hidden}
        .horror-layer.stage-1{animation:horrorGlitch .18s steps(2) infinite}
        .horror-layer.stage-2{background:radial-gradient(ellipse at center,transparent 35%,rgba(60,0,0,.55) 100%);animation:horrorPulse 3.2s ease-in-out infinite}
        @keyframes horrorGlitch{
          0%{transform:translate(0);filter:none}
          25%{transform:translate(-6px,2px);filter:hue-rotate(90deg) saturate(3)}
          50%{transform:translate(5px,-3px);filter:invert(.85)}
          75%{transform:translate(-3px,-1px);filter:hue-rotate(-60deg) contrast(1.6)}
          100%{transform:translate(0);filter:none}
        }
        @keyframes horrorPulse{0%,100%{opacity:.75}50%{opacity:1}}
        .horror-scan{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.22) 0 2px,transparent 2px 4px)}
        .horror-win{position:absolute;width:min(300px,78vw);background:#ece9d8;border:2px solid #0831d9;border-radius:8px 8px 4px 4px;box-shadow:6px 6px 0 rgba(0,0,0,.55);pointer-events:auto;font-family:Tahoma,"Microsoft JhengHei",sans-serif;animation:horrorPop .25s steps(3)}
        @keyframes horrorPop{from{transform:scale(.92) translateY(6px);opacity:0}to{transform:none;opacity:1}}
        .horror-win .bar{background:linear-gradient(180deg,#0058e6,#3a93ff 12%,#288eff 40%,#127dff 88%,#036ffc);color:#fff;font-weight:700;font-size:13px;padding:5px 10px;border-radius:6px 6px 0 0;display:flex;justify-content:space-between;align-items:center}
        .horror-win .x{background:linear-gradient(180deg,#f1a192,#e81123);border:1px solid #fff;border-radius:3px;color:#fff;width:21px;height:21px;line-height:1;cursor:pointer}
        .horror-win .body{color:#111;font-size:14px;padding:16px 14px 18px;display:flex;gap:12px;align-items:flex-start}
        .horror-win .ico{flex:none;width:34px;height:34px;border-radius:50%;background:#e81123;color:#fff;font-weight:900;display:grid;place-items:center;font-size:20px}
        .horror-exit{position:absolute;right:16px;bottom:104px;pointer-events:auto;background:rgba(20,0,0,.85);color:#ffb3b3;border:1px solid #e81123;border-radius:999px;padding:10px 18px;font-size:14px;cursor:pointer}
        html.horror-on body{filter:saturate(.55) contrast(1.08)}
        html.horror-on.overlay-on body{filter:none!important;overflow:hidden!important}
        html.horror-on body *:not(.horror-layer):not(.horror-layer *){font-family:Wingdings,"Wingdings 2","Segoe UI Symbol","Noto Sans Symbols 2",fantasy!important;text-transform:uppercase!important;letter-spacing:.14em!important}
        html.horror-on main h1,html.horror-on main h2,html.horror-on main h3{transform:skewX(-4deg)}
        html.horror-on body img{filter:invert(.88) hue-rotate(140deg) contrast(1.5) saturate(.4)!important;animation:horrorImg .5s steps(2) infinite}
        @keyframes horrorImg{0%{transform:translate(0) scaleX(1)}25%{transform:translate(-4px,2px) scaleX(-1)}50%{transform:translate(3px,-2px) skewX(3deg)}75%{transform:translate(-2px,0) scaleY(1.04)}100%{transform:translate(0) scaleX(1)}}
        .horror-device{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:min(360px,88vw);height:300px;background:#ece9d8;border:2px solid #0831d9;border-radius:8px 8px 4px 4px;box-shadow:8px 8px 0 rgba(0,0,0,.6);pointer-events:auto;font-family:Tahoma,"Microsoft JhengHei",sans-serif;animation:horrorPop .25s steps(3);z-index:3}
        .horror-device .body{color:#111;font-size:15px;padding:18px 16px;line-height:1.65}
        .horror-device .agree{position:absolute;left:24px;bottom:22px;background:linear-gradient(180deg,#fdfdfd,#ece9d8);border:1px solid #003c74;border-radius:3px;padding:7px 20px;font-size:14px;cursor:pointer}

        /* Win95/98 retro skin + blood */
        html.horror-on body{background:#008080!important}
        html.horror-on .glass-1,html.horror-on .glass-2,html.horror-on .glass-3,html.horror-on .glass-tonal,html.horror-on .glass-card,html.horror-on article,html.horror-on .card{
          background-color:#c0c0c0!important;color:#000!important;border-radius:0!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
          border:2px outset #ffffff!important;border-top:26px solid #000080!important;
          box-shadow:inset -1px -1px #0a0a0a,inset 1px 1px #dfdfdf,4px 4px 0 rgba(0,0,0,.45)!important;
          background-image:radial-gradient(circle at 88% 30px,rgba(139,0,0,.85) 0 7px,transparent 8px),radial-gradient(circle at 92% 52px,rgba(160,0,0,.7) 0 4px,transparent 5px),radial-gradient(circle at 6% 92%,rgba(120,0,0,.55) 0 10px,transparent 11px),linear-gradient(180deg,transparent 0 26px,rgba(139,0,0,.0) 26px),linear-gradient(90deg,transparent 86%,rgba(139,0,0,.75) 86.5% 87.5%,transparent 88%)!important;
          background-repeat:no-repeat!important}
        html.horror-on .glass-1 *,html.horror-on .glass-2 *,html.horror-on .glass-3 *,html.horror-on article *{color:#000!important;text-shadow:none!important}
        html.horror-on button,html.horror-on .btn,html.horror-on a.btn{
          background:#c0c0c0!important;color:#000!important;border:2px outset #ffffff!important;border-radius:0!important;box-shadow:inset -1px -1px #0a0a0a,inset 1px 1px #dfdfdf!important;backdrop-filter:none!important}
        html.horror-on button:active,html.horror-on .btn:active{border-style:inset!important}
        html.horror-on input,html.horror-on textarea,html.horror-on select{background:#fff!important;color:#000!important;border:2px inset #808080!important;border-radius:0!important}
        html.horror-on a{color:#000080!important}
        html.horror-on nav,html.horror-on header,html.horror-on footer{background:#c0c0c0!important;border-radius:0!important;border:2px outset #fff!important;color:#000!important}
        html.horror-on nav *,html.horror-on header *,html.horror-on footer *{color:#000!important}
        .horror-device .cancel{position:absolute;background:linear-gradient(180deg,#fdfdfd,#ece9d8);border:1px solid #003c74;border-radius:3px;padding:7px 20px;font-size:14px;cursor:pointer;transition:left .12s,top .12s;white-space:nowrap}
      `}</style>
      <div className="horror-scan" />
      {stage !== 0 && (
        <iframe
          title="horror music"
          src="https://www.youtube.com/embed/-sOadAaGiq4?autoplay=1&loop=1&playlist=-sOadAaGiq4&controls=0"
          allow="autoplay; encrypted-media"
          style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none', border: 0 }}
        />
      )}
      {scare && (
        <div aria-hidden="true" style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.88)', display: 'grid', placeItems: 'center', zIndex: 4 }}>
          <svg width="min(72vw,420px)" viewBox="0 0 200 260">
            <ellipse cx="100" cy="130" rx="72" ry="112" fill="#0a0a0c" stroke="#2a0000" strokeWidth="3" />
            <ellipse cx="72" cy="105" rx="13" ry="20" fill="#000" />
            <ellipse cx="128" cy="105" rx="13" ry="20" fill="#000" />
            {scareVariant !== 1 && <circle cx="72" cy="105" r="3.5" fill="#ff2222" />}
            <circle cx="128" cy="105" r="3.5" fill="#ff2222" />
            <ellipse cx="100" cy={scareVariant === 2 ? 195 : 185} rx={scareVariant === 2 ? 34 : 22} ry={scareVariant === 2 ? 52 : 38} fill="#000" />
            {scareVariant === 1 && <path d="M55 205 Q100 235 145 205" stroke="#7a0000" strokeWidth="5" fill="none" />}
            {scareVariant === 2 && <path d="M40 60 L70 95 M160 55 L132 92" stroke="#3a0000" strokeWidth="4" />}
          </svg>
        </div>
      )}
      {bsod && (
        <div onClick={() => { if (bsodPct >= 100) window.location.reload(); }} style={{ position: 'fixed', inset: 0, background: '#0078d7', color: '#fff', zIndex: 200, padding: '12vh 10vw', opacity: 1, pointerEvents: 'auto', fontFamily: 'Segoe UI, Microsoft JhengHei, sans-serif', cursor: 'pointer' }}>
          <div style={{ fontSize: '110px', fontWeight: 300, lineHeight: 1 }}>:(</div>
          <p style={{ fontSize: 'clamp(18px,4.5vw,26px)', lineHeight: 1.6, marginTop: '28px', maxWidth: '640px' }}>
            你的 Chen¹⁰⁰⁰ XP 發生問題，必須重新啟動。<br />
            我們只收集某些錯誤資訊，然後為你重新啟動。
          </p>
          <p style={{ marginTop: '36px', fontSize: '15px', lineHeight: 1.9 }}>
            完成百分比：{bsodPct}%<br />
            終止代碼：PIRATED_COPY_DETECTED<br />
            失敗的操作：serial_verification.sys
          </p>
          {bsodPct >= 100 && <p style={{ marginTop: '28px', fontSize: '13px', opacity: 0.85 }}>點任意處重新啟動</p>}
        </div>
      )}
      {antiPiracy && !bsod && (
        <div style={{ position: 'absolute', inset: 0, background: '#000', color: '#e8e8e8', zIndex: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '32px', pointerEvents: 'auto', fontFamily: 'Courier New, monospace' }}>
          <div style={{ fontSize: '13px', letterSpacing: '0.35em', color: '#ff3333', marginBottom: '18px' }}>WARNING</div>
          <div style={{ fontSize: 'clamp(20px,5vw,30px)', fontWeight: 700, lineHeight: 1.5, marginBottom: '18px' }}>偵測到未授權的副本</div>
          <p style={{ maxWidth: '520px', lineHeight: 1.9, fontSize: '15px', opacity: 0.9 }}>
            此網站的副本未經授權散布是違法行為。<br />
            你的裝置資訊已被記錄。<br />
            請立即關閉此頁面，並支持正版。
          </p>
          <p style={{ marginTop: '22px', fontSize: '13px', color: '#888' }}>ChenOS Anti-Piracy System — Error 0x50IRACY</p>
          <p style={{ marginTop: '26px', fontSize: '14px', lineHeight: 1.8 }}>請輸入序號，確認您使用的是正版 Chen¹⁰⁰⁰ XP：</p>
          <div style={{ display: 'flex', gap: '10px', marginTop: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <input
              value={serial}
              onChange={(e) => { setSerial(e.target.value); setSerialError(''); }}
              onKeyDown={(e) => { if (e.key === 'Enter') document.getElementById('serial-submit')?.click(); }}
              placeholder="輸入序號"
              autoFocus
              autoComplete="off"
              style={{ background: '#0d0d0d', color: '#fff', border: '1px solid #555', borderRadius: '6px', padding: '10px 14px', fontFamily: 'Courier New, monospace', fontSize: '16px', textAlign: 'center' }}
            />
            <button
              id="serial-submit"
              onClick={() => {
                if (serial === 'Chen1000') { setAntiPiracy(false); setSerial(''); setSerialError(''); setSerialAttempts(0); }
                else {
                  const n = serialAttempts + 1;
                  setSerialAttempts(n);
                  if (n >= 5) setBsod(true);
                  else setSerialError(`序號錯誤。此副本可能為盜版。（${n}/5）`);
                }
              }}
              style={{ background: 'transparent', color: '#ffb3b3', border: '1px solid #e81123', borderRadius: '999px', padding: '10px 22px', cursor: 'pointer' }}
            >
              驗證序號
            </button>
          </div>
          {serialError && <p style={{ marginTop: '14px', color: '#ff5555', fontSize: '14px' }}>{serialError}</p>}
        </div>
      )}
      {stage === 2 && windows.map((w) => (
        <div key={w.id} className="horror-win" style={{ left: `${w.x}%`, top: `${w.y}%` }}>
          <div className="bar"><span>{w.title}</span>
            <button className="x" aria-label="關閉" onClick={() => { setWindows((all) => all.filter((x) => x.id !== w.id)); setAntiPiracy(true); }}>×</button>
          </div>
          <div className="body"><div className="ico">!</div><div>{w.body}</div></div>
        </div>
      ))}
      {devicePopup && stage === 0 && (
        <div className="horror-device" role="alertdialog" aria-label="偵測到新裝置">
          <div className="bar" style={{ background: 'linear-gradient(180deg,#0058e6,#3a93ff 12%,#288eff 40%,#127dff 88%,#036ffc)', color: '#fff', fontWeight: 700, fontSize: 13, padding: '5px 10px', borderRadius: '6px 6px 0 0' }}>
            偵測到新裝置
          </div>
          <div className="body">
            偵測到新裝置（{deviceName}）正在連接…<br />
是否同意連線？
          </div>
          <button className="agree" onClick={() => { setDevicePopup(false); start(); }}>同意連線</button>
          <button
            className="cancel"
            style={{ left: `${cancelPos.x}%`, top: `${cancelPos.y}%` }}
            onPointerEnter={dodgeCancel}
            onPointerDown={(e) => { e.preventDefault(); dodgeCancel(); }}
            onClick={(e) => { e.preventDefault(); dodgeCancel(); }}
          >
            取消
          </button>
        </div>
      )}
      {denied && stage === 2 && !antiPiracy && !bsod && (
        <div role="alertdialog" aria-label="存取被拒" style={{ position: 'fixed', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: 'min(320px,86vw)', background: '#c0c0c0', border: '2px outset #fff', boxShadow: '4px 4px 0 rgba(0,0,0,.45)', zIndex: 60, pointerEvents: 'auto', fontFamily: 'Tahoma, sans-serif' }}>
          <div style={{ background: '#000080', color: '#fff', fontWeight: 700, fontSize: 13, padding: '4px 8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>ChenOS</span>
            <button aria-label="關閉" onClick={() => setDenied(false)} style={{ background: '#c0c0c0', border: '2px outset #fff', width: 20, height: 18, lineHeight: 1, cursor: 'pointer', color: '#000' }}>×</button>
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '18px 16px 8px', color: '#000', fontSize: 14 }}>
            <span style={{ flex: '0 0 auto', width: 34, height: 34, borderRadius: '50%', background: '#c00000', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 22 }}>×</span>
            <span>你沒有這個檔案的存取權限。</span>
          </div>
          <div style={{ textAlign: 'center', padding: '10px 0 16px' }}>
            <button onClick={() => setDenied(false)} style={{ background: '#c0c0c0', border: '2px outset #fff', padding: '4px 34px', cursor: 'pointer', color: '#000', fontSize: 14 }}>確定</button>
          </div>
        </div>
      )}
      {stage !== 0 && <button className="horror-exit" onClick={exit}>離開恐怖模式（Esc）</button>}
    </div>
  );
}
