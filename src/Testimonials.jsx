import { useRef, useState } from "react";
import { ArrowLeft } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { ArrowRight } from "@phosphor-icons/react/dist/csr/ArrowRight";

// Fictional examples for the optional layout study. Keep out of the public portfolio.
const samples = [
  ["The forecast changed overnight. By the time I picked up my phone, they’d moved the whole shoot indoors and found a kitchen I liked better than the first one.", "Agency producer"],
  ["We had the talent for forty minutes. They’d rehearsed every move with a stand-in, so we had time to try the one take that wasn’t on the board. That’s the one we ran.", "Creative director"],
  ["We needed to cut a day. They walked us through what we’d lose with each option, and we ended up keeping the scene we cared about most.", "Executive producer"],
];

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const touch = useRef(null);
  function move(step) {
    setIndex(n => (n + step + samples.length) % samples.length);
  }
  function swipe(event) {
    if (!touch.current) return;
    const dx = event.changedTouches[0].clientX - touch.current.clientX;
    const dy = event.changedTouches[0].clientY - touch.current.clientY;
    if (Math.abs(dx) > Math.max(45, 1.5 * Math.abs(dy))) move(dx < 0 ? 1 : -1);
    touch.current = null;
  }
  return <section id="testimonials" aria-label="Sample testimonials" aria-roledescription="carousel" data-reveal
    onKeyDown={event => {
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    }}>
    <div className="quotes wrap">
      <button className="icon" aria-label="Previous testimonial" onClick={() => move(-1)}><ArrowLeft size={26} /></button>
      <div className="quotes-stage" aria-live="polite" aria-atomic="true"
        onTouchStart={e => { touch.current = e.touches.length === 1 ? e.touches[0] : null; }}
        onTouchEnd={swipe} onTouchCancel={() => { touch.current = null; }}>
        {samples.map(([text, role], i) =>
          <figure key={role} aria-hidden={index !== i}>
            <blockquote>“{text}”</blockquote>
            <figcaption>{role} · Sample quote</figcaption>
          </figure>
        )}
      </div>
      <button className="icon" aria-label="Next testimonial" onClick={() => move(1)}><ArrowRight size={26} /></button>
    </div>
  </section>;
}
