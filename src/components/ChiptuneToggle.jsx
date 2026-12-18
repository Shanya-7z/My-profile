import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

// 8-bit shmup chiptune loop, synthesized with WebAudio (no audio files).
// Square-wave lead arpeggio + triangle bass + noise hats, ~150 BPM.
const LEAD = [
  659, 0, 784, 988, 1319, 0, 988, 784,
  880, 0, 1047, 1319, 1568, 0, 1319, 1047,
  784, 0, 988, 1175, 1568, 0, 1175, 988,
  659, 784, 988, 784, 659, 0, 494, 0,
];
const BASS = [
  165, 0, 165, 0, 247, 0, 165, 0,
  220, 0, 220, 0, 330, 0, 220, 0,
  196, 0, 196, 0, 294, 0, 196, 0,
  165, 0, 247, 0, 165, 0, 123, 0,
];
const STEP = 60 / 150 / 2; // eighth notes at 150 BPM

export default function ChiptuneToggle() {
  const [on, setOn] = useState(false);
  const [locked, setLocked] = useState(false);
  const ctxRef = useRef(null);
  const timerRef = useRef(null);
  const stepRef = useRef(0);
  const nextTimeRef = useRef(0);
  const horrorRef = useRef(false);
  useEffect(() => {
    const onHorror = () => { horrorRef.current = true; };
    const offHorror = () => { horrorRef.current = false; };
    window.addEventListener('horror-on', onHorror);
    window.addEventListener('horror-off', offHorror);
    const onTogether = () => { setLocked(true); };
    const offTogether = () => { setLocked(false); };
    window.addEventListener('listen-together-on', onTogether);
    window.addEventListener('listen-together-off', offTogether);
    return () => {
      window.removeEventListener('horror-on', onHorror);
      window.removeEventListener('horror-off', offHorror);
      window.removeEventListener('listen-together-on', onTogether);
      window.removeEventListener('listen-together-off', offTogether);
    };
  }, []);

  function tone(freq, time, dur, type, vol) {
    const ctx = ctxRef.current;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = horrorRef.current ? freq * 0.71 : freq;
    if (horrorRef.current) osc.detune.value = -180;
    gain.gain.setValueAtTime(vol, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  function hat(time) {
    const ctx = ctxRef.current;
    const len = Math.floor(ctx.sampleRate * 0.03);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6000;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(time);
  }

  function schedule() {
    const ctx = ctxRef.current;
    while (nextTimeRef.current < ctx.currentTime + 0.15) {
      const i = stepRef.current % LEAD.length;
      const t = nextTimeRef.current;
      if (!horrorRef.current && LEAD[i]) tone(LEAD[i], t, STEP * 0.9, 'square', 0.045);
      if (!horrorRef.current && BASS[i]) tone(BASS[i], t, STEP * 0.95, 'triangle', 0.09);
      if (!horrorRef.current && i % 2 === 1) hat(t);
      stepRef.current += 1;
      nextTimeRef.current += STEP;
    }
  }

  function start() {
    if (!ctxRef.current) {
      ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    const ctx = ctxRef.current;
    ctx.resume();
    stepRef.current = 0;
    nextTimeRef.current = ctx.currentTime + 0.05;
    schedule();
    timerRef.current = setInterval(schedule, 40);
  }

  function stop() {
    clearInterval(timerRef.current);
    timerRef.current = null;
  }

  useEffect(() => () => stop(), []);
  useEffect(() => { if (locked && on) { stop(); setOn(false); } }, [locked, on]);

  useEffect(() => {
    if (!on) return undefined;
    let lastPew = 0;
    const pew = () => {
      const ctx = ctxRef.current;
      if (!ctx || ctx.currentTime - lastPew < 0.32) return;
      lastPew = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(1320, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(220, ctx.currentTime + 0.09);
      gain.gain.setValueAtTime(0.02, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    };
    const boom = () => {
      const ctx = ctxRef.current;
      if (!ctx) return;
      const len = Math.floor(ctx.sampleRate * 0.35);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, ctx.currentTime);
      filter.frequency.exponentialRampToValueAtTime(90, ctx.currentTime + 0.35);
      const gain = ctx.createGain();
      gain.gain.value = 0.16;
      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start();
    };
    window.addEventListener('shmup-shoot', pew);
    window.addEventListener('shmup-explode', boom);
    window.addEventListener('horror-scare', boom);
    return () => {
      window.removeEventListener('shmup-shoot', pew);
      window.removeEventListener('shmup-explode', boom);
      window.removeEventListener('horror-scare', boom);
    };
  }, [on]);

  return (
    <button
      type="button"
      className={`chiptune-fab glass-2${on ? ' is-on' : ''}`}
      aria-pressed={on}
      disabled={locked}
      style={locked ? { opacity: 0.35, pointerEvents: 'none' } : undefined}
      aria-label={locked ? '一起聽模式中，8-bit 音樂已鎖定' : on ? '關閉 8-bit 音樂' : '開啟 8-bit 音樂'}
      title={on ? '關閉 8-bit 音樂' : '開啟 8-bit 音樂'}
      onClick={() => {
        if (on) stop();
        else start();
        setOn(!on);
      }}
    >
      {on ? <Volume2 size={22} /> : <VolumeX size={22} />}
    </button>
  );
}
