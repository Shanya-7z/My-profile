import { useCallback, useEffect, useRef, useState } from 'react';
import { Disc3, ExternalLink, Music2, Radio } from 'lucide-react';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import { GlassSurface } from '../components/Glass.jsx';
import { musicConfig } from '../data/music.js';

const API = 'https://api.listenbrainz.org/1/user';
const { listenBrainzUser, appName, pollMs, recentCount } = musicConfig;

/* Metrolist/YouTube Music metadata sometimes drops featured artists
   and uses a generic release name ("歌曲"). Fix known cases and hide
   generic album names instead of showing them as if they were albums. */
const ARTIST_FIXES = {
  'lost in the fire::gesaffelstein': {
    artist_name: 'Gesaffelstein & The Weeknd',
    release_name: 'Hyperion',
  },
};
const GENERIC_RELEASES = new Set(['歌曲', 'song', 'single', '單曲', 'ep']);
function normalizeMeta(meta) {
  if (!meta) return meta;
  const key = `${(meta.track_name ?? '').trim().toLowerCase()}::${(meta.artist_name ?? '').trim().toLowerCase()}`;
  const fix = ARTIST_FIXES[key];
  let release = meta.release_name ?? null;
  if (release && GENERIC_RELEASES.has(release.trim().toLowerCase())) release = null;
  if (!fix && release === (meta.release_name ?? null)) return meta;
  return {
    ...meta,
    artist_name: fix?.artist_name ?? meta.artist_name,
    release_name: release ?? fix?.release_name ?? null,
  };
}
function normalizeListen(listen) {
  if (!listen?.track_metadata) return listen;
  return { ...listen, track_metadata: normalizeMeta(listen.track_metadata) };
}

function trackKey(meta) {
  if (!meta) return null;
  return (
    meta.mbid_mapping?.recording_mbid ||
    `${meta.track_name ?? ''}::${meta.artist_name ?? ''}`
  );
}


/* Which app the listen came from. Metrolist scrobbles carry
   submission_client "Metrolist"; Spotify plays imported by
   ListenBrainz carry music_service "spotify.com". */
function sourceOf(meta) {
  const info = meta?.additional_info ?? {};
  const hay = [info.music_service, info.music_service_name, info.submission_client, info.media_player]
    .filter(Boolean).join(' ').toLowerCase();
  if (hay.includes('spotify')) return { name: 'Spotify', kind: 'spotify' };
  if (hay.includes('metrolist')) return { name: 'Metrolist', kind: 'metrolist' };
  return { name: info.submission_client || appName, kind: 'other' };
}


const PIPED_APIS = [
  'https://pipedapi.ducks.party',
  'https://pipedapi.kavin.rocks',
  'https://pipedapi-libre.kavin.rocks',
  'https://pipedapi.leptons.xyz',
  'https://pipedapi.nosebs.ru',
  'https://api.piped.yt',
];
async function findVideoId(meta, durationMs = null) {
  const q = `${meta.artist_name} ${meta.track_name}`;
  for (const base of PIPED_APIS) {
    try {
      const res = await fetch(`${base}/search?q=${encodeURIComponent(q)}&filter=music_songs`, { signal: AbortSignal.timeout(6000) });
      if (!res.ok) continue;
      const data = await res.json();
      const items = (data.items || []).filter((i) => i.url && i.url.includes('watch?v='));
      if (!items.length) continue;
      // Prefer a result whose length matches the track actually playing,
      // so a live/MV/sped-up version does not win just by ranking first.
      const targetSec = durationMs ? durationMs / 1000 : null;
      const item = targetSec
        ? [...items].sort((a, b) => {
            const da = a.duration > 0 ? Math.abs(a.duration - targetSec) : Infinity;
            const db = b.duration > 0 ? Math.abs(b.duration - targetSec) : Infinity;
            return da - db;
          })[0]
        : items[0];
      return { id: item.url.split('watch?v=')[1].split('&')[0], api: base };
    } catch { /* try next */ }
  }
  try {
    const res = await fetch('https://api.invidious.io/instances.json?sort_by=type,users', { signal: AbortSignal.timeout(6000) });
    const list = await res.json();
    const hosts = list.filter(([, v]) => v && v.cors && v.api && v.type === 'https').map(([h]) => h).slice(0, 5);
    for (const host of hosts) {
      try {
        const r = await fetch(`https://${host}/api/v1/search?q=${encodeURIComponent(q)}&type=video`, { signal: AbortSignal.timeout(6000) });
        if (!r.ok) continue;
        const data = await r.json();
        const item = (data || []).find((i) => i.videoId);
        if (item) return { id: item.videoId, api: null };
      } catch { /* try next */ }
    }
  } catch { /* no instance */ }
  return null;
}

function SourceIcon({ kind }) {
  if (kind === 'spotify') {
    return (
      <svg viewBox="0 0 24 24" width="13" height="13" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <circle cx="12" cy="12" r="10" fill="currentColor" stroke="none" opacity="0.25" />
        <path d="M7.5 10.2c3-0.9 6.2-0.7 9 0.7" />
        <path d="M8 13c2.5-0.7 5-0.5 7.3 0.6" />
        <path d="M8.6 15.6c2-0.5 3.9-0.4 5.7 0.5" />
      </svg>
    );
  }
  return <Music2 size={13} aria-hidden="true" />;
}

function coverUrl(meta) {
  // Recent listens carry caa_release_mbid (the release that actually has
  // cover art in the Cover Art Archive); playing-now often has no
  // mbid_mapping at all. Prefer caa_*, fall back to release_mbid.
  const mapping = meta?.mbid_mapping;
  const mbid = mapping?.caa_release_mbid || mapping?.release_mbid;
  return mbid ? `https://coverartarchive.org/release/${mbid}/front-250` : null;
}

/* ---- Fallback cover lookup via MusicBrainz search ----
   ListenBrainz often has no mbid_mapping for CJK releases, so when the
   direct release_mbid is missing we search MusicBrainz by album+artist,
   then by recording+artist, and use the first release that actually has
   front cover art. Results (including misses) are cached in-memory;
   searches run through a serial queue spaced >1s to respect the
   MusicBrainz rate limit. Any failure leaves the placeholder. */
const coverCache = new Map(); // key -> Promise<string|null>
let mbQueue = Promise.resolve();
let lastMbAt = 0;

function escapeLucene(s) {
  return String(s).replace(/["\\]/g, ' ').trim();
}

function mbSearch(path, query) {
  const run = async () => {
    const wait = Math.max(0, 1100 - (Date.now() - lastMbAt));
    if (wait) await new Promise((r) => setTimeout(r, wait));
    lastMbAt = Date.now();
    const url = `https://musicbrainz.org/ws/2/${path}/?query=${encodeURIComponent(query)}&fmt=json&limit=5`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  };
  const result = mbQueue.then(run, run);
  mbQueue = result.catch(() => {});
  return result;
}

function imageLoads(url) {
  // Verify via Image() instead of fetch HEAD: coverartarchive.org
  // redirects to archive.org, whose response lacks CORS headers, so a
  // fetch() check fails in the browser even when the art exists. An
  // <img> load is not subject to CORS and matches how it will render.
  return new Promise((resolve) => {
    const img = new Image();
    const timer = setTimeout(() => resolve(false), 6000);
    img.onload = () => {
      clearTimeout(timer);
      resolve(true);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(false);
    };
    img.src = url;
  });
}

async function firstCover(candidates) {
  for (const id of candidates.slice(0, 6)) {
    const url = `https://coverartarchive.org/release/${id}/front-250`;
    // eslint-disable-next-line no-await-in-loop
    if (await imageLoads(url)) return url;
  }
  return null;
}

function lookupCover(meta) {
  const artist = meta?.artist_name;
  const album = meta?.release_name;
  const track = meta?.track_name;
  if (!artist || (!album && !track)) return Promise.resolve(null);
  const key = `${artist}|${album ?? ''}|${track ?? ''}`;
  if (!coverCache.has(key)) {
    coverCache.set(
      key,
      (async () => {
        const candidates = [];
        if (album) {
          try {
            const data = await mbSearch(
              'release',
              `release:"${escapeLucene(album)}" AND artist:"${escapeLucene(artist)}"`,
            );
            for (const r of data?.releases ?? []) candidates.push(r.id);
          } catch { /* fall through to recording search */ }
          const hit = await firstCover(candidates);
          if (hit) return hit;
        }
        if (track) {
          try {
            const data = await mbSearch(
              'recording',
              `recording:"${escapeLucene(track)}" AND artist:"${escapeLucene(artist)}"`,
            );
            const releases = [];
            for (const rec of data?.recordings ?? []) {
              for (const rel of rec.releases ?? []) releases.push(rel);
            }
            // Prefer a release whose title overlaps the album name.
            const norm = (s) => String(s ?? '').replace(/\s+/g, '').toLowerCase();
            const albumNorm = norm(album);
            releases.sort((a, b) => {
              const score = (rel) =>
                albumNorm && (norm(rel.title).includes(albumNorm) || albumNorm.includes(norm(rel.title)))
                  ? 0
                  : 1;
              return score(a) - score(b);
            });
            const ids = [...new Set(releases.map((r) => r.id))].filter(
              (id) => !candidates.includes(id),
            );
            return firstCover(ids);
          } catch {
            return null;
          }
        }
        return null;
      })().catch(() => null),
    );
  }
  return coverCache.get(key);
}


/* ---- Playback session persistence ----
   ListenBrainz playing-now expires when a track ends, and repeat-one
   looping in Metrolist may not resend it, so the card used to drop out
   of the playing state mid-loop. It also reset the elapsed timer on
   every page refresh. We persist the session (track + first-seen time)
   in localStorage: refresh restores the timer, progress is shown
   modulo the track duration (loop-aware), and a grace window keeps
   the playing state alive while playing-now is silent. */
const SESSION_KEY = 'kris-now-playing';
const SESSION_MAX_AGE_MS = 2 * 60 * 60 * 1000;
const GRACE_MIN_MS = 10 * 60 * 1000;

function sameTrack(a, b) {
  return Boolean(
    a && b && a.track_name === b.track_name && a.artist_name === b.artist_name,
  );
}

function loadSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s?.track_name || !s?.artist_name || !s?.firstSeenAt) return null;
    if (Date.now() - s.firstSeenAt > SESSION_MAX_AGE_MS) return null;
    return { ...s, ...normalizeMeta(s) };
  } catch {
    return null;
  }
}

function saveSession(session) {
  try {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  } catch { /* storage unavailable: session lives in memory only */ }
}

function graceMs(session) {
  // Measured from lastConfirmedAt, which for an inferred session is the
  // track's start (listened_at): duration + max(duration, 10min) gives
  // one full play plus a loop-continuation window.
  const duration = session?.duration_ms ?? 0;
  return duration + Math.max(duration, GRACE_MIN_MS);
}

/* Infer a playing session from the newest recent listen. Metrolist
   scrobbles every loop restart, so when playing-now is empty (expired,
   or repeat-one never resent it) the latest listen still tells us the
   track is playing if now is inside listened_at + duration + grace.
   firstSeenAt = listened_at also gives accurate loop progress
   ((now - firstSeenAt) % duration) on a fresh page load with no
   stored session. Returns null when the listen is too old or has no
   duration to reason with. */
function inferSession(listen, now = Date.now()) {
  const meta = listen?.track_metadata;
  const durationMs = meta?.additional_info?.duration_ms;
  const start = (listen?.listened_at ?? 0) * 1000;
  if (!meta?.track_name || !meta?.artist_name || !durationMs || !start) {
    return null;
  }
  const grace = Math.max(durationMs, GRACE_MIN_MS);
  if (now < start || now >= start + durationMs + grace) return null;
  if (now - start >= SESSION_MAX_AGE_MS) return null;
  return {
    track_name: meta.track_name,
    artist_name: meta.artist_name,
    release_name: meta.release_name ?? null,
    duration_ms: durationMs,
    firstSeenAt: start,
    lastConfirmedAt: start,
    startKnown: true,
  };
}

function sessionInGrace(session, now = Date.now()) {
  return Boolean(
    session &&
      now - session.firstSeenAt < SESSION_MAX_AGE_MS &&
      now - session.lastConfirmedAt < graceMs(session),
  );
}

function formatClock(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function relativeTime(unixSeconds) {
  const diff = Date.now() / 1000 - unixSeconds;
  if (diff < 60) return '剛剛';
  if (diff < 3600) return `${Math.floor(diff / 60)} 分鐘前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小時前`;
  if (diff < 172800) return '昨天';
  if (diff < 604800) return `${Math.floor(diff / 86400)} 天前`;
  return new Date(unixSeconds * 1000).toLocaleDateString('zh-TW', {
    month: 'numeric',
    day: 'numeric',
  });
}

function Cover({ meta, size = 'large', borrowFrom = null }) {
  // Playing-now payloads have no mbid_mapping, but the same track in
  // recent listens usually does — reuse that cover before searching.
  let direct = coverUrl(meta);
  if (!direct && borrowFrom && meta) {
    const match = borrowFrom.find((listen) => {
      const m = listen?.track_metadata;
      return (
        m &&
        m.track_name === meta.track_name &&
        m.artist_name === meta.artist_name
      );
    });
    if (match) direct = coverUrl(match.track_metadata);
  }
  const [lookedUp, setLookedUp] = useState(null);
  const [failed, setFailed] = useState(false);
  const metaKey = `${meta?.artist_name ?? ''}|${meta?.release_name ?? ''}|${meta?.track_name ?? ''}`;

  // No release_mbid: look the cover up in the background. Text renders
  // immediately with the placeholder; the art swaps in when found.
  useEffect(() => {
    setLookedUp(null);
    setFailed(false);
    if (direct || !meta) return undefined;
    let cancelled = false;
    lookupCover(meta).then((url) => {
      if (!cancelled && url) setLookedUp(url);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [direct, metaKey]);

  const url = direct ?? lookedUp;

  if (!url || failed) {
    return (
      <div className={`music-cover music-cover--${size} music-cover--placeholder`} aria-hidden="true">
        <Music2 size={size === 'large' ? 40 : 20} />
      </div>
    );
  }
  return (
    <img
      className={`music-cover music-cover--${size}`}
      src={url}
      alt={`${meta.release_name || meta.track_name} 專輯封面`}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

function Equalizer() {
  return (
    <span className="music-eq" aria-hidden="true">
      <span /><span /><span /><span />
    </span>
  );
}

export default function Music() {
  const [nowPlaying, setNowPlaying] = useState(null); // track_metadata | null
  const [together, setTogether] = useState(false);
  const [togetherVideo, setTogetherVideo] = useState(null);
  const [togetherStatus, setTogetherStatus] = useState('');
  const [togetherBlocked, setTogetherBlocked] = useState(false);
  const togetherKeyRef = useRef(null);
  const togetherAudioRef = useRef(null);
  const [recent, setRecent] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ok | error
  const [session, setSession] = useState(loadSession);
  const [tick, setTick] = useState(() => Date.now());
  const sectionRef = useRef(null);
  const visibleRef = useRef(false);
  const playingKeyRef = useRef(null);
  const sessionRef = useRef(session);

  const updateSession = useCallback((next) => {
    sessionRef.current = next;
    saveSession(next);
    setSession(next);
  }, []);

  const fetchRecent = useCallback(async () => {
    try {
      const res = await fetch(`${API}/${listenBrainzUser}/listens?count=${recentCount * 3}`);
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      const listens = (data?.payload?.listens ?? []).map(normalizeListen);
      // Collapse consecutive repeats (looping one song) in the recent
      // list, keeping the newest play of each run.
      const deduped = listens.filter(
        (listen, i) => i === 0 || !sameTrack(listen.track_metadata, listens[i - 1].track_metadata),
      );
      setRecent(deduped.slice(0, recentCount));
      setStatus('ok');
      // Session bookkeeping against the newest listen: a different
      // track that started after our session began ends the session;
      // the same track scrobbled again (a loop restart) extends it.
      let current = sessionRef.current;
      const newest = listens[0];
      if (current && newest) {
        const newestMeta = newest.track_metadata;
        const newestStart = (newest.listened_at ?? 0) * 1000;
        if (sameTrack(newestMeta, current)) {
          if (newestStart > current.lastConfirmedAt) {
            current = { ...current, lastConfirmedAt: newestStart };
            // A fresh scrobble of the same track is a loop restart:
            // recalibrate an unknown start to the real boundary.
            if (!current.startKnown && newestStart > current.firstSeenAt) {
              current = { ...current, firstSeenAt: newestStart, startKnown: true };
            }
            updateSession(current);
          }
        } else if (newestStart >= current.firstSeenAt) {
          current = null;
          updateSession(null);
        }
      }
      // No valid session and playing-now is silent: infer the playing
      // state from the newest listen (fresh load mid-loop). A newer
      // different track reaches here too, since it just cleared the
      // old session above, so the session switches to it.
      if (
        newest &&
        !playingKeyRef.current &&
        !(current && sessionInGrace(current))
      ) {
        const inferred = inferSession(newest);
        if (inferred) updateSession(inferred);
      }
      return listens;
    } catch {
      setStatus((s) => (s === 'ok' ? s : 'error'));
      return null;
    }
  }, [updateSession]);

  const fetchPlaying = useCallback(async () => {
    try {
      const res = await fetch(`${API}/${listenBrainzUser}/playing-now`);
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      const meta = normalizeMeta(data?.payload?.listens?.[0]?.track_metadata ?? null);
      const key = trackKey(meta);
      const changed = key !== playingKeyRef.current;
      playingKeyRef.current = key;
      const now = Date.now();
      if (meta) {
        const stored = sessionRef.current;
        if (
          sameTrack(stored, meta) &&
          now - stored.firstSeenAt < SESSION_MAX_AGE_MS
        ) {
          // Same session (incl. after a refresh): keep the original
          // start so the timer continues instead of resetting.
          updateSession({
            ...stored,
            release_name: meta.release_name ?? stored.release_name,
            duration_ms:
              meta.additional_info?.duration_ms ?? stored.duration_ms,
            lastConfirmedAt: now,
          });
        } else {
          // New track: infer the real start from the newest listen
          // when it matches and is still inside the duration window.
          const listens = changed ? await fetchRecent() : null;
          const durationMs = meta.additional_info?.duration_ms;
          let firstSeenAt = now;
          let startKnown = false;
          const newest = listens?.[0];
          if (newest && sameTrack(newest.track_metadata, meta) && durationMs) {
            const start = (newest.listened_at ?? 0) * 1000;
            if (start > 0 && now - start >= 0 && now - start < durationMs) {
              firstSeenAt = start;
              startKnown = true;
            }
          }
          updateSession({
            track_name: meta.track_name,
            artist_name: meta.artist_name,
            release_name: meta.release_name ?? null,
            duration_ms: durationMs ?? null,
            firstSeenAt,
            lastConfirmedAt: now,
            startKnown,
          });
        }
        if (changed) fetchRecent();
      } else if (changed) {
        // Playing-now went silent: keep the session for the loop
        // grace window; refresh recents to spot a newer track.
        fetchRecent();
      }
      setNowPlaying(meta);
      setStatus('ok');
    } catch {
      setStatus((s) => (s === 'ok' ? s : 'error'));
    }
  }, [fetchRecent, updateSession]);

  // Initial load + poll playing-now only while the section is on screen
  // and the tab is visible.
  useEffect(() => {
    fetchPlaying();
    fetchRecent();
    const el = sectionRef.current;
    let observer;
    if (el && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          visibleRef.current = entries[0].isIntersecting;
          if (visibleRef.current) fetchPlaying();
        },
        { rootMargin: '200px' },
      );
      observer.observe(el);
    } else {
      visibleRef.current = true;
    }
    const timer = setInterval(() => {
      if (visibleRef.current && document.visibilityState === 'visible') {
        fetchPlaying();
        // While playing-now is silent, keep checking recents so a new
        // loop scrobble refreshes lastConfirmedAt (and a newer track
        // can take over the session) without a page reload.
        if (!playingKeyRef.current) fetchRecent();
      }
    }, pollMs);
    return () => {
      clearInterval(timer);
      observer?.disconnect();
    };
  }, [fetchPlaying, fetchRecent]);

  // 1s ticker for the elapsed counter while playing or in loop grace.
  useEffect(() => {
    if (!nowPlaying && !session) return undefined;
    const timer = setInterval(() => setTick(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [nowPlaying, session]);

  // Expire the session once the grace window (or max age) passes with
  // no confirmation, so the card falls back to LAST PLAYED.
  useEffect(() => {
    if (session && !nowPlaying && !sessionInGrace(session, tick)) {
      updateSession(null);
    }
  }, [session, nowPlaying, tick, updateSession]);

  const inGrace = !nowPlaying && sessionInGrace(session, tick);
  const isPlaying = Boolean(nowPlaying) || inGrace;
  const sessionMeta = session
    ? {
        track_name: session.track_name,
        artist_name: session.artist_name,
        release_name: session.release_name,
      }
    : null;
  const displayMeta =
    nowPlaying ?? (inGrace ? sessionMeta : recent[0]?.track_metadata) ?? null;
  const durationMs =
    nowPlaying?.additional_info?.duration_ms ?? session?.duration_ms ?? null;
  // Elapsed counts from the persisted session start (survives refresh)
  // and wraps modulo the duration so repeat-one loops stay sensible.
  const elapsedRawMs =
    session && sameTrack(session, displayMeta)
      ? Math.max(0, tick - session.firstSeenAt)
      : 0;
  const elapsedMs = durationMs ? elapsedRawMs % durationMs : elapsedRawMs;
  // ListenBrainz playing-now carries no start timestamp. When the
  // session start could not be inferred from a scrobble (e.g. the
  // page opened mid-track after a pause), the elapsed time would be
  // fabricated, so show an indeterminate bar instead of a wrong
  // clock; the next loop scrobble recalibrates it.
  const startKnown = session?.startKnown === true;
  const progress =
    isPlaying && durationMs && startKnown ? elapsedMs / durationMs : null;

  // Depend on the track's identity strings, NOT the displayMeta object:
  // the 1s elapsed ticker and the 20s poll recreate that object for the
  // same track, and an object dependency made the effect cleanup cancel
  // the in-flight search (alive=false) while the key guard then refused
  // to restart it — together mode stuck on 「尋找歌曲中…」 forever,
  // guaranteed in the loop-grace state where sessionMeta is rebuilt
  // every render.
  const togetherTrackKey = trackKey(displayMeta);
  const togetherArtist = displayMeta?.artist_name ?? null;
  const togetherTrack = displayMeta?.track_name ?? null;
  useEffect(() => {
    window.dispatchEvent(new Event(together ? 'listen-together-on' : 'listen-together-off'));
    if (!together) {
      setTogetherVideo(null); setTogetherStatus(''); setTogetherBlocked(false);
      togetherKeyRef.current = null;
      return undefined;
    }
    if (!togetherTrackKey || !togetherArtist || !togetherTrack) return undefined;
    if (togetherTrackKey === togetherKeyRef.current) return undefined;
    togetherKeyRef.current = togetherTrackKey;
    setTogetherStatus('尋找歌曲中…');
    setTogetherVideo(null);
    setTogetherBlocked(false);
    let alive = true;
    findVideoId(
      { artist_name: togetherArtist, track_name: togetherTrack },
      durationMs,
    ).then(async (found) => {
      if (!alive) return;
      if (!found) { setTogetherStatus('這首歌找不到可播放的版本'); return; }
      // Prefer a direct audio stream (no YouTube ads). The embed is
      // never started on its own — it may open with an ad, which the
      // site owner explicitly does not want sprung on a visitor — so
      // it waits behind an explicit tap that says so.
      if (found.api) {
        try {
          const r = await fetch(`${found.api}/streams/${found.id}`, { signal: AbortSignal.timeout(8000) });
          const data = await r.json();
          const audio = (data.audioStreams || []).filter((a) => a.url).sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))[0];
          if (alive && audio) {
            setTogetherVideo({ audio: audio.url, embedPending: found.id });
            setTogetherStatus('');
            return;
          }
        } catch { /* offer the embed below */ }
      }
      if (alive) {
        setTogetherVideo({ embedPending: found.id });
        setTogetherStatus('這首找不到無廣告音訊');
      }
    });
    return () => { alive = false; };
    // durationMs is read for search matching only; a duration arriving
    // late for the same track must not restart the search.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [together, togetherTrackKey, togetherArtist, togetherTrack]);

  // The audio element mounts after an async search, outside the tap
  // that started together mode, so mobile browsers may refuse autoplay
  // with sound. Try explicitly and surface a tap-to-play button
  // instead of failing silently.
  useEffect(() => {
    if (!together || !togetherVideo?.audio) return;
    const el = togetherAudioRef.current;
    if (!el) return;
    el.play().then(
      () => setTogetherBlocked(false),
      () => setTogetherBlocked(true),
    );
  }, [together, togetherVideo?.audio]);

  return (
    <section className="section" id="music" aria-label="Now Playing" ref={sectionRef}>
      <div className="container">
        <SectionHeading
          kicker="音樂"
          title="Now Playing"
          subtitle="透過 Metrolist / Spotify 聽的歌，即時同步到這裡。"
        />

        <div className="music-layout">
          <Reveal>
            <GlassSurface
              as="article"
              level={3}
              spotlight
              tilt={{ max: 4.5, touchMax: 3.5, lift: -2 }}
              className={`music-rpc${isPlaying ? ' is-playing' : ' is-idle'}`}
              aria-live="polite"
            >
              {displayMeta ? (
                <>
                  <div className="music-rpc-art">
                    <Cover meta={displayMeta} borrowFrom={recent} />
                    <span className="music-rpc-badge" aria-hidden="true">
                      {isPlaying ? <Radio size={16} /> : <Disc3 size={16} />}
                    </span>
                  </div>
                  <div className="music-rpc-body">
                    <p className="music-rpc-header">
                      <span className="music-rpc-status">
                        {isPlaying ? (
                          <>
                            <Equalizer /> 正在聆聽 · LISTENING
                          </>
                        ) : (
                          '最近播放 · LAST PLAYED'
                        )}
                      </span>
                      {(() => { const src = sourceOf(displayMeta); return (
                        <span className={`music-rpc-app is-${src.kind}`}>
                          <SourceIcon kind={src.kind} /> {src.name}
                        </span>
                      ); })()}
                    </p>
                    <h3 className="music-rpc-title">{displayMeta.track_name}</h3>
                    <p className="music-rpc-artist">{displayMeta.artist_name}</p>
                    {displayMeta.release_name ? (
                      <p className="music-rpc-album">{displayMeta.release_name}</p>
                    ) : null}
                    {isPlaying ? (
                      <div className="music-rpc-progress">
                        <div
                          className="music-progress-track"
                          role="progressbar"
                          aria-label="播放進度"
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={
                            progress != null ? Math.round(progress * 100) : undefined
                          }
                        >
                          <div
                            className={`music-progress-fill${progress == null ? ' is-indeterminate' : ''}`}
                            style={
                              progress != null
                                ? { width: `${progress * 100}%` }
                                : undefined
                            }
                          />
                        </div>
                        <span className="music-rpc-time">
                          {startKnown ? formatClock(elapsedMs) : '播放中'}
                          {durationMs ? ` / ${formatClock(durationMs)}` : ''}
                        </span>
                      </div>
                    ) : recent[0] ? (
                      <p className="music-rpc-time">{relativeTime(recent[0].listened_at)}</p>
                    ) : null}
                    <button
                      type="button"
                      className="btn btn-tonal glass-2"
                      style={{ marginTop: '12px' }}
                      onClick={() => setTogether((v) => !v)}
                    >
                      {together ? '離開一起聽' : isPlaying ? '跟我一起聽' : '聽我剛剛在聽什麼歌'}
                    </button>
                    {together && togetherStatus ? (
                      <p className="music-rpc-time">{togetherStatus}</p>
                    ) : null}
                    {together && togetherStatus === '這首歌找不到可播放的版本' && togetherArtist && togetherTrack ? (
                      <a
                        className="btn btn-tonal glass-2"
                        style={{ marginTop: '8px', display: 'inline-block' }}
                        href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${togetherArtist} ${togetherTrack}`)}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        在 YouTube 搜尋這首歌（可能有廣告）
                      </a>
                    ) : null}
                    {together && togetherBlocked && togetherVideo?.audio ? (
                      <button
                        type="button"
                        className="btn btn-tonal glass-2"
                        style={{ marginTop: '8px' }}
                        onClick={() => {
                          togetherAudioRef.current?.play().then(
                            () => setTogetherBlocked(false),
                            () => setTogetherStatus('播放失敗，換首歌再試試'),
                          );
                        }}
                      >
                        點我播放
                      </button>
                    ) : null}
                    {together && togetherVideo?.embedPending && !togetherVideo?.audio ? (
                      <button
                        type="button"
                        className="btn btn-tonal glass-2"
                        style={{ marginTop: '8px' }}
                        onClick={() => {
                          setTogetherVideo({ embed: togetherVideo.embedPending });
                          setTogetherStatus('');
                        }}
                      >
                        用 YouTube 播放（可能有廣告）
                      </button>
                    ) : null}
                    {together && togetherVideo?.audio ? (
                      <audio
                        ref={togetherAudioRef}
                        src={togetherVideo.audio}
                        autoPlay
                        loop
                        onError={() => {
                          setTogetherBlocked(false);
                          setTogetherVideo((v) => (v?.embedPending ? { embedPending: v.embedPending } : null));
                          setTogetherStatus('音訊串流播不了');
                        }}
                      />
                    ) : null}
                    {together && togetherVideo?.embed ? (
                      <iframe
                        title="跟我一起聽"
                        src={`https://www.youtube-nocookie.com/embed/${togetherVideo.embed}?autoplay=1&rel=0`}
                        allow="autoplay; encrypted-media"
                        style={{ position: 'absolute', width: 1, height: 1, opacity: 0, pointerEvents: 'none', border: 0 }}
                      />
                    ) : null}
                  </div>
                </>
              ) : (
                <div className="music-rpc-empty">
                  <span className="music-rpc-empty-icon" aria-hidden="true">
                    <Music2 size={30} />
                  </span>
                  <p className="music-rpc-header">正在聆聽 · LISTENING</p>
                  <p className="music-rpc-empty-text">
                    {status === 'error'
                      ? '暫時連不上 ListenBrainz，稍後再回來看看。'
                      : status === 'loading'
                        ? '載入聆聽紀錄中…'
                        : `還沒有播放紀錄 — 用 ${appName} 播一首歌，這裡就會出現。`}
                  </p>
                </div>
              )}
            </GlassSurface>
          </Reveal>

          <Reveal delay={120}>
            <div className="music-recent">
              <h3 className="music-recent-title">最近播放</h3>
              {recent.length > 0 ? (
                <ul className="music-recent-list">
                  {recent.map((listen, i) => {
                    const meta = listen.track_metadata;
                    return (
                      <li
                        key={`${listen.listened_at}-${trackKey(meta)}-${i}`}
                        className="music-row glass-tonal"
                      >
                        <Cover meta={meta} size="small" />
                        <div className="music-row-text">
                          <span className="music-row-title">{meta.track_name}</span>
                          <span className="music-row-artist">{meta.artist_name}</span>
                        </div>
                        <span className="music-row-time">
                          {relativeTime(listen.listened_at)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="music-recent-empty">
                  {status === 'error'
                    ? '聆聽紀錄暫時無法載入。'
                    : '還沒有紀錄，第一首歌播完就會出現在這裡。'}
                </p>
              )}
              <a
                className="music-profile-link"
                href={`https://listenbrainz.org/user/${listenBrainzUser}/`}
                target="_blank"
                rel="noreferrer"
              >
                ListenBrainz 個人頁 <ExternalLink size={14} aria-hidden="true" />
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
