import { useEffect, useRef, useState } from 'react';
import { Gamepad2, Music2, Radio, Tv, Trophy, MessageCircle } from 'lucide-react';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';

const USER_ID = '1104030386335531058';
const API = `https://api.lanyard.rest/v1/users/${USER_ID}`;
const POLL_MS = 30000;

const STATUS = {
  online: { label: '在線上', color: '#23a55a' },
  idle: { label: '閒置', color: '#f0b232' },
  dnd: { label: '請勿打擾', color: '#f23f43' },
  offline: { label: '離線', color: '#80848e' },
};

const TYPE_LABEL = { 0: '正在遊玩', 1: '正在直播', 2: '正在聆聽', 3: '正在觀看', 5: '正在競賽' };
const TYPE_ICON = { 0: Gamepad2, 1: Radio, 2: Music2, 3: Tv, 5: Trophy };

function fmtElapsed(ms) {
  if (ms < 0) ms = 0;
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  return `${h > 0 ? `${h}:` : ''}${mm}:${String(sec).padStart(2, '0')}`;
}

function assetUrl(activity) {
  const img = activity?.assets?.large_image;
  if (!img) return null;
  if (img.startsWith('mp:')) return `https://media.discordapp.net/${img.slice(3)}`;
  if (img.startsWith('spotify:')) return `https://i.scdn.co/image/${img.slice(8)}`;
  if (activity.application_id) {
    return `https://cdn.discordapp.com/app-assets/${activity.application_id}/${img}.png`;
  }
  return null;
}

function ActivityRow({ activity, now }) {
  const Icon = TYPE_ICON[activity.type] ?? MessageCircle;
  const img = assetUrl(activity);
  const start = activity.timestamps?.start;
  return (
    <li className="discord-activity">
      {img ? (
        <img className="discord-activity-img" src={img} alt="" loading="lazy"
          onError={(e) => { e.currentTarget.style.display = 'none'; }} />
      ) : (
        <span className="discord-activity-img discord-activity-icon" aria-hidden="true">
          <Icon size={22} />
        </span>
      )}
      <div className="discord-activity-text">
        <span className="discord-activity-kind">{TYPE_LABEL[activity.type] ?? '活動'}</span>
        <strong>{activity.name}</strong>
        {activity.details ? <span>{activity.details}</span> : null}
        {activity.state ? <span>{activity.state}</span> : null}
        {start ? <span className="discord-elapsed">已進行 {fmtElapsed(now - start)}</span> : null}
      </div>
    </li>
  );
}

export default function DiscordStatus() {
  const [data, setData] = useState(null); // lanyard data or null
  const [now, setNow] = useState(Date.now());
  const sectionRef = useRef(null);
  const visibleRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const res = await fetch(API);
        const json = await res.json();
        if (!cancelled) setData(json?.success ? json.data : null);
      } catch {
        if (!cancelled) setData(null);
      }
    };
    load();
    const el = sectionRef.current;
    let observer;
    if (el && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        ([entry]) => { visibleRef.current = entry.isIntersecting; },
        { rootMargin: '200px' },
      );
      observer.observe(el);
    } else {
      visibleRef.current = true;
    }
    const timer = setInterval(() => {
      if (visibleRef.current && document.visibilityState === 'visible') load();
    }, POLL_MS);
    return () => { cancelled = true; clearInterval(timer); observer?.disconnect(); };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const user = data?.discord_user;
  const status = STATUS[data?.discord_status] ?? STATUS.offline;
  const activities = (data?.activities ?? []).filter((a) => a.type !== 4);
  const custom = (data?.activities ?? []).find((a) => a.type === 4);
  const spotify = data?.listening_to_spotify ? data.spotify : null;
  const avatarUrl = user?.avatar
    ? `https://cdn.discordapp.com/avatars/${USER_ID}/${user.avatar}.png?size=256`
    : null;

  const spStart = spotify?.timestamps?.start;
  const spEnd = spotify?.timestamps?.end;
  const spProgress = spStart && spEnd
    ? Math.min(100, Math.max(0, ((now - spStart) / (spEnd - spStart)) * 100))
    : 0;

  return (
    <section className="section" id="discord" aria-label="Discord 即時狀態" ref={sectionRef}>
      <div className="container">
        <SectionHeading
          kicker="Discord"
          title="Right Now."
          subtitle="我在 Discord 上的即時狀態，正在玩什麼、聽什麼，都在這裡。"
        />
        <Reveal>
          <article className="discord-card glass-2 spotlight">
            <div className="discord-banner" aria-hidden="true" />
            <div className="discord-head">
              <div className="discord-avatar-wrap">
                {avatarUrl ? (
                  <img className="discord-avatar" src={avatarUrl} alt="Discord 頭像" />
                ) : (
                  <span className="discord-avatar discord-avatar-fallback" aria-hidden="true">蘇</span>
                )}
                <span className="discord-status-dot" style={{ background: status.color }}
                  aria-label={status.label} />
              </div>
              <div className="discord-names">
                <h3>蘇苡安 <span className="discord-suian">suian</span></h3>
                <p>shanya_7z · {data ? status.label : '狀態同步準備中'}</p>
                {custom?.state ? <p className="discord-custom">{custom.state}</p> : null}
              </div>
            </div>

            {!data ? (
              <p className="discord-pending">狀態同步準備中，等等就好 (◕ᴗ◕✿)</p>
            ) : (
              <>
                {spotify ? (
                  <div className="discord-spotify">
                    {spotify.album_art_url ? (
                      <img className="discord-activity-img" src={spotify.album_art_url} alt="" loading="lazy" />
                    ) : (
                      <span className="discord-activity-img discord-activity-icon" aria-hidden="true">
                        <Music2 size={22} />
                      </span>
                    )}
                    <div className="discord-activity-text">
                      <span className="discord-activity-kind">正在聆聽 Spotify</span>
                      <strong>{spotify.song}</strong>
                      <span>{spotify.artist}</span>
                      {spotify.album ? <span>{spotify.album}</span> : null}
                      {spStart && spEnd ? (
                        <>
                          <div className="discord-progress" aria-hidden="true">
                            <div style={{ width: `${spProgress}%` }} />
                          </div>
                          <span className="discord-elapsed">
                            {fmtElapsed(now - spStart)} / {fmtElapsed(spEnd - spStart)}
                          </span>
                        </>
                      ) : null}
                    </div>
                  </div>
                ) : null}

                {activities.length > 0 ? (
                  <ul className="discord-activities">
                    {activities
                      .filter((a) => !(spotify && a.type === 2 && a.name === 'Spotify'))
                      .map((a, i) => (
                        <ActivityRow key={`${a.name}-${i}`} activity={a} now={now} />
                      ))}
                  </ul>
                ) : !spotify ? (
                  <p className="discord-pending">目前沒有進行中的活動。</p>
                ) : null}
              </>
            )}
          </article>
        </Reveal>
      </div>
    </section>
  );
}
