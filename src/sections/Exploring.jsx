import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import { exploring } from '../data/content.js';

export default function Exploring() {
  return (
    <section className="section" id="exploring" aria-label="Currently Exploring">
      <div className="container">
        <SectionHeading
          kicker="正在探索"
          title="Currently Exploring"
          subtitle="這些是我目前持續投入時間研究與實作的主題。"
        />
        <div className="exploring-list">
          {exploring.map((topic, i) => (
            <Reveal key={topic.title} delay={i * 60}>
              <div className="exploring-row">
                <span className="exploring-index" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3>{topic.title}</h3>
                  <span className="zh">{topic.zh}</span>
                </div>
                <span className="exploring-tag glass-tonal">{topic.tag}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
