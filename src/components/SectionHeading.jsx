import Reveal from './Reveal.jsx';

export default function SectionHeading({ kicker, title, subtitle }) {
  return (
    <Reveal className="section-head">
      <span className="section-kicker glass-1">{kicker}</span>
      <h2 className="section-title">{title}</h2>
      {subtitle ? <p className="section-sub">{subtitle}</p> : null}
    </Reveal>
  );
}
