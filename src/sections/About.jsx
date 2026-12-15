import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import { about, profile } from '../data/content.js';

export default function About() {
  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="container">
        <SectionHeading kicker={about.kicker} title={about.title} />
        <div className="about-grid">
          <Reveal className="about-side">
            <div className="about-avatar glass-2" aria-hidden="true">K</div>
            <p className="about-id">
              <strong>
                {profile.englishName} · {profile.chineseName}
              </strong>
              ID / {profile.identifier}
              <br />
              Discord / {profile.discord}
            </p>
          </Reveal>

          <Reveal delay={120}>
            <p className="about-text" id="about-title">
              {about.segments.map((segment, i) =>
                segment.highlight ? (
                  <span key={i} className="hl">
                    {segment.text}
                  </span>
                ) : (
                  <span key={i}>{segment.text}</span>
                ),
              )}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
