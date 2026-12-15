import Reveal from '../components/Reveal.jsx';
import { philosophy } from '../data/content.js';

export default function Philosophy() {
  return (
    <section className="section" aria-label="Personal Philosophy">
      <div className="container">
        <Reveal className="philosophy glass-3">
          <h2>{philosophy.headline}</h2>
          <p>{philosophy.text}</p>
        </Reveal>
      </div>
    </section>
  );
}
