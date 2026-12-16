import { useEffect, useRef, useState } from 'react';
import { ArrowRight, User } from 'lucide-react';

// XP welcome/login screen shown after boot when no visitor name is
// stored yet. Blue gradient, user tile, name input; skip = guest.
export default function LoginScreen({ onSubmit, onSkip }) {
  const [name, setName] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    inputRef.current?.focus();
    return () => { document.body.style.overflow = ''; };
  }, []);

  const submit = (e) => {
    e.preventDefault();
    const clean = name.trim().slice(0, 24);
    if (clean) onSubmit(clean);
    else onSkip();
  };

  return (
    <div className="login-screen" role="dialog" aria-modal="true" aria-label="歡迎登入">
      <div className="login-topbar" aria-hidden="true" />
      <div className="login-main">
        <div className="login-left">
          <div className="boot-flag login-flag" aria-hidden="true">
            <span className="f-r" /><span className="f-g" />
            <span className="f-b" /><span className="f-y" />
          </div>
          <p className="login-brand">Chen<span className="boot-xp">1000</span></p>
          <p className="login-hint">點選你的名字開始</p>
        </div>
        <div className="login-divider" aria-hidden="true" />
        <form className="login-form" onSubmit={submit}>
          <div className="login-tile">
            <span className="login-avatar" aria-hidden="true"><User size={34} /></span>
            <span className="login-tile-text">
              <strong>{name.trim() || '訪客'}</strong>
              <small>輸入名字，讓我跟你打招呼</small>
            </span>
          </div>
          <label className="login-label" htmlFor="visitor-name">你的名字</label>
          <input
            id="visitor-name"
            ref={inputRef}
            className="login-input"
            type="text"
            value={name}
            maxLength={24}
            autoComplete="name"
            placeholder="例如：小明"
            onChange={(e) => setName(e.target.value)}
          />
          <div className="login-actions">
            <button type="submit" className="login-enter">
              登入 <ArrowRight size={18} aria-hidden="true" />
            </button>
            <button type="button" className="login-skip" onClick={onSkip}>
              以訪客身分繼續
            </button>
          </div>
        </form>
      </div>
      <div className="login-bottombar">
        <span>登入後，首頁會用你的名字跟你打招呼</span>
        <span aria-hidden="true">Chen 1000 Personal Edition</span>
      </div>
    </div>
  );
}
