import { useEffect, useRef, useState } from 'react';
import { AtSign, Check, Copy, ExternalLink, MessageCircle, Users } from 'lucide-react';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import { useSpotlight } from '../components/Spotlight.jsx';
import { profile } from '../data/content.js';

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const timer = useRef(null);
  const onPointerMove = useSpotlight();

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copyDiscord = async () => {
    try {
      await navigator.clipboard.writeText(profile.discord);
    } catch {
      // Fallback for browsers without async clipboard permission.
      const textarea = document.createElement('textarea');
      textarea.value = profile.discord;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      textarea.remove();
    }
    setCopied(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <section className="section" id="contact" aria-label="Let's Connect">
      <div className="container">
        <SectionHeading
          kicker="聯絡方式"
          title="Let's Connect."
          subtitle="想聊科技、手機或任何有趣的東西，都可以在這裡找到我。"
        />
        <div className="contact-grid">
          <Reveal>
            <article className="contact-card discord spotlight" onPointerMove={onPointerMove}>
              <h3>
                <MessageCircle size={26} aria-hidden="true" />
                Discord
              </h3>
              <span className="contact-handle">{profile.discord}</span>
              <p>複製我的 Discord 使用者名稱，加我好友或直接傳訊息。</p>
              <button
                type="button"
                className="btn btn-filled"
                onClick={copyDiscord}
                aria-label={`複製 Discord 使用者名稱 ${profile.discord}`}
              >
                {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
                {copied ? '已複製！' : '複製使用者名稱'}
              </button>
              <span aria-live="polite" className="sr-only">
                {copied ? 'Discord 使用者名稱已複製到剪貼簿' : ''}
              </span>
            </article>
          </Reveal>

          <Reveal delay={120}>
            <article className="contact-card threads spotlight" onPointerMove={onPointerMove}>
              <h3>
                <AtSign size={26} aria-hidden="true" />
                Threads
              </h3>
              <span className="contact-handle">{profile.threadsHandle}</span>
              <p>我在 Threads 分享科技觀察、刷機心得與日常碎片。</p>
              <a
                className="btn btn-filled"
                href={profile.threadsUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`在新分頁開啟 Threads ${profile.threadsHandle}`}
              >
                <ExternalLink size={18} aria-hidden="true" />
                前往 Threads
              </a>
            </article>
          </Reveal>
          <Reveal delay={240} className="contact-server-reveal">
            <article className="contact-card server spotlight" onPointerMove={onPointerMove}>
              <h3>
                <Users size={26} aria-hidden="true" />
                Discord 伺服器
              </h3>
              <p>這是很多人在裡面跟我聊天的地方 👇</p>
              <a
                className="btn btn-filled"
                href={profile.discordServerUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="在新分頁開啟 Discord 伺服器邀請連結"
              >
                <ExternalLink size={18} aria-hidden="true" />
                加入伺服器
              </a>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
