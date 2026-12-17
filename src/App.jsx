import { useState } from 'react';
import { ArrowUp } from 'lucide-react';
import Nav from './components/Nav.jsx';
import BootScreen from './components/BootScreen.jsx';
import LoginScreen from './components/LoginScreen.jsx';
import ShmupBackground from './components/ShmupBackground.jsx';
import VisitorCounter from './components/VisitorCounter.jsx';
import ChiptuneToggle from './components/ChiptuneToggle.jsx';
import EasterEggs from './components/EasterEggs.jsx';
import HorrorMode from './components/HorrorMode.jsx';
import Hero from './sections/Hero.jsx';
import About from './sections/About.jsx';
import Names from './sections/Names.jsx';
import Interests from './sections/Interests.jsx';
import Music from './sections/Music.jsx';
import DiscordStatus from './sections/DiscordStatus.jsx';
import PhoneJourney from './sections/PhoneJourney.jsx';
import Exploring from './sections/Exploring.jsx';
import Projects from './sections/Projects.jsx';
import Works from './sections/Works.jsx';
import Philosophy from './sections/Philosophy.jsx';
import Contact from './sections/Contact.jsx';
import { useScrollProgress } from './hooks/useScroll.js';
import { profile } from './data/content.js';

export default function App() {
  const progress = useScrollProgress();
  const [stage, setStage] = useState('boot'); // boot -> login -> done
  const [visitorName, setVisitorName] = useState(() => {
    try { return localStorage.getItem('kris-visitor-name') || ''; } catch { return ''; }
  });
  const booted = stage === 'done';
  const onBootDone = () => setStage(visitorName ? 'done' : 'login');
  const onLogin = (name) => {
    setVisitorName(name);
    try { localStorage.setItem('kris-visitor-name', name); } catch { /* private mode */ }
    setStage('done');
  };

  return (
    <>
      <BootScreen onDone={onBootDone} />
      {stage === 'login' && (
        <LoginScreen onSubmit={onLogin} onSkip={() => setStage('done')} />
      )}
      <ShmupBackground visitorName={visitorName} />
      <div
        className="scroll-progress"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden="true"
      />
      <Nav />
      <ChiptuneToggle />
      <EasterEggs />
      <HorrorMode />

      <main className={booted ? 'is-booted' : ''}>
        <Hero visitorName={visitorName} active={booted} />
        <About />
        <Names />
        <Interests />
        <Music />
        <DiscordStatus />
        <PhoneJourney />
        <Exploring />
        <Projects />
        <Works />
        <Philosophy />
        <Contact />
      </main>

      <footer className="container footer">
        <div>
          <span className="brand">
            {profile.englishName} · {profile.chineseName}
          </span>
          <br />
          {profile.subtitle}
          <VisitorCounter />
        </div>
        <a className="to-top glass-1" href="#top">
          <ArrowUp size={17} aria-hidden="true" />
          回到頂部
        </a>
      </footer>
    </>
  );
}
