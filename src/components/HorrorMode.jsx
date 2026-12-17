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
  const typedRef = useRef('');
  const timersRef = useRef([]);

  const exit = () => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    setStage(0);
    setWindows([]);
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
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  });

  useEffect(() => {
    if (stage !== 2) return undefined;
    const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&@$?!/\\|<>*+=~^';
    const nodes = [];
    const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.textContent.trim().length > 1) nodes.push({ node, orig: node.textContent });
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
    const id = setInterval(scramble, 420);
    return () => {
      clearInterval(id);
      for (const item of nodes) item.node.textContent = item.orig;
    };
  }, [stage]);

  if (stage === 0) return null;

  return (
    <div className={`horror-layer stage-${stage}`} aria-hidden="false">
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
        html.horror-on main,html.horror-on main *{font-family:Wingdings,"Wingdings 2","Segoe UI Symbol","Noto Sans Symbols 2",fantasy!important;text-transform:uppercase!important;letter-spacing:.14em!important}
        html.horror-on main h1,html.horror-on main h2,html.horror-on main h3{transform:skewX(-4deg)}
      `}</style>
      <div className="horror-scan" />
      {stage === 2 && windows.map((w) => (
        <div key={w.id} className="horror-win" style={{ left: `${w.x}%`, top: `${w.y}%` }}>
          <div className="bar"><span>{w.title}</span>
            <button className="x" aria-label="關閉" onClick={() => setWindows((all) => all.filter((x) => x.id !== w.id))}>×</button>
          </div>
          <div className="body"><div className="ico">!</div><div>{w.body}</div></div>
        </div>
      ))}
      <button className="horror-exit" onClick={exit}>離開恐怖模式（Esc）</button>
    </div>
  );
}
