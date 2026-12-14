import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import { icons } from '../components/icons.js';
import { useSpotlight } from '../components/Spotlight.jsx';
import { interests } from '../data/content.js';

const tones = ['tone-primary', 'tone-surface', 'tone-tertiary', 'tone-secondary'];

export default function Interests() {
  const onPointerMove = useSpotlight();

  return (
    <section className="section" id="interests" aria-label="What I'm Into">
      <div className="container">
        <SectionHeading kicker="興趣" title="What I'm Into" />
        <div className="interests-grid">
          {interests.map((interest, i) => {
            const Icon = icons[interest.icon];
            return (
              <Reveal key={interest.title} delay={(i % 4) * 90}>
                <article
                  className={`interest-card spotlight ${tones[i % tones.length]}`}
                  onPointerMove={onPointerMove}
                >
                  <div className="interest-icon" aria-hidden="true">
                    {Icon ? <Icon size={26} /> : null}
                  </div>
                  <div>
                    <h3>{interest.title}</h3>
                    <span className="zh">{interest.zh}</span>
                  </div>
                  <p>{interest.description}</p>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
