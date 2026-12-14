import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Reveal from '../components/Reveal.jsx';
import SectionHeading from '../components/SectionHeading.jsx';
import { icons } from '../components/icons.js';
import { useSpotlight } from '../components/Spotlight.jsx';
import { projects } from '../data/content.js';

function ProjectCard({ project, delay }) {
  const [open, setOpen] = useState(false);
  const onPointerMove = useSpotlight();
  const Icon = icons[project.icon];
  const detailId = `project-${project.title.replace(/\s+/g, '-').toLowerCase()}`;

  return (
    <Reveal delay={delay} className="project-card-wrap">
      <article className="project-card spotlight" onPointerMove={onPointerMove}>
        <div className="project-head">
          <div className="project-icon" aria-hidden="true">
            {Icon ? <Icon size={27} /> : null}
          </div>
          <div>
            <h3>{project.title}</h3>
            <span className="zh">{project.zh}</span>
          </div>
        </div>

        <p className="project-summary">{project.summary}</p>

        <button
          type="button"
          className="project-toggle"
          aria-expanded={open}
          aria-controls={detailId}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? '收起詳情' : '查看詳情'}
          <ChevronDown size={18} aria-hidden="true" />
        </button>

        <div id={detailId} className={`project-detail${open ? ' open' : ''}`} aria-hidden={!open}>
          <div>
            <p>{project.detail}</p>
            <ul className="project-points">
              {project.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export default function Projects() {
  return (
    <section className="section" id="projects" aria-label="Selected Projects">
      <div className="container">
        <SectionHeading
          kicker="探索專案"
          title="Selected Projects"
          subtitle="不是為了展示而做的專案，而是我實際在研究與實作的方向。"
        />
        <div className="projects-grid">
          {projects.map((project, i) => (
            <ProjectCard key={project.title} project={project} delay={(i % 2) * 100} />
          ))}
        </div>
      </div>
    </section>
  );
}
