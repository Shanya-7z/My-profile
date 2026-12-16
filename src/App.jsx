import { useState } from 'react';
import { ArrowUp } from 'lucide-react';
import Nav from './components/Nav.jsx';
import BootScreen from './components/BootScreen.jsx';
import ShmupBackground from './components/ShmupBackground.jsx';
import Hero from './sections/Hero.jsx';
import About from './sections/About.jsx';
import Names from './sections/Names.jsx';
import Interests from './sections/Interests.jsx';
import Music from './sections/Music.jsx';
import PhoneJourney from './sections/PhoneJourney.jsx';
import Exploring from './sections/Exploring.jsx';
import Projects from './sections/Projects.jsx';
import Works from './sections/Works.jsx';
import Philosophy from './sections/Philosophy.jsx';
import Contact from './sections/Contact.jsx';
import { useTheme } from './hooks/useTheme.js';
import { useScrollProgress } from './hooks/useScroll.js';
import { profile } from './data/content.js';

export default function App() {
  const { theme, accent, setAccent, toggleTheme } = useTheme();
  const progress = useScrollProgress();
  const [booted, setBooted] = useState(false);

  return (
    <>
      <BootScreen onDone={() => setBooted(true)} />
      <ShmupBackground />
      <div
        className="scroll-progress"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden="true"
      />
      <Nav
        theme={theme}
        accent={accent}
        onToggleTheme={toggleTheme}
        onAccentChange={setAccent}
      />

      <main className={booted ? 'is-booted' : ''}>
        <Hero />
        <About />
        <Names />
        <Interests />
        <Music />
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
        </div>
        <a className="to-top glass-1" href="#top">
          <ArrowUp size={17} aria-hidden="true" />
          回到頂部
        </a>
      </footer>
    </>
  );
}
