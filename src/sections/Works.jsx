import { ArrowUpRight, Gamepad2 } from 'lucide-react';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import { GlassCard } from '../components/Glass.jsx';
import { works } from '../data/content.js';

export default function Works() {
  return (
    <section className="section" id="works" aria-label="我的作品">
      <div className="container">
        <SectionHeading
          kicker="我的作品"
          title="Works"
          subtitle="做出來、已經上線的東西。點下去就能直接玩、直接用。"
        />
        <div className="works-grid">
          {works.map((work, i) => (
            <Reveal key={work.title} delay={i * 80}>
              <GlassCard tilt={{ max: 5, lift: -4 }} className="work-card">
                <div className="project-head">
                  <div className="project-icon" aria-hidden="true">
                    <Gamepad2 size={27} />
                  </div>
                  <div>
                    <h3>{work.title}</h3>
                    <span className="zh">{work.zh}</span>
                  </div>
                </div>
                <p className="project-summary">{work.summary}</p>
                <ul className="project-points">
                  {work.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
                <a
                  className="work-link glass-tonal"
                  href={work.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  打開作品 <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
