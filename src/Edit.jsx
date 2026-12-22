import { useState } from "react";
import { Hero } from "./Hero";
import { stories } from "./Stories";
import { services } from "./content";
import { ServiceArt } from "./ServiceArt";
import { InquiryForm } from "./InquiryForm";
import { Work } from "./Work";

const links = [
  ["About", "#intro"], ["Work", "#work"], ["Case studies", "#stories"],
  ["Services", "#services"], ["Contact", "#contact"],
];

function Opening() {
  const [motion, setMotion] = useState(true);
  return <>
    <Hero links={links} motion={motion} />
    <section className="edit-intro" id="intro" aria-label="About Creative Productions">
      <div className="wrap">
        <div className="edit-about">
          <h2 className="kicker">About us</h2>
          <button type="button" className="motion-preference" aria-pressed={!motion} onClick={() => setMotion(!motion)}>
            {motion ? "Pause reel" : "Resume reel"}
          </button>
        </div>
        <div data-reveal>
          <p>Bring us a script and we’ll put together the budget, crew and schedule. Already have a director? We can join your team as line producers.</p>
          <a className="text-link" href="#contact">Request a bid</a>
        </div>
      </div>
    </section>
  </>;
}

function SetNotes() {
  return <section className="edit-stories wrap" id="stories" aria-label="Case studies">
    <h2 className="edit-heading">On the set</h2>
    <div className="edit-pair">
      {stories.map(story => <article key={story.key}>
        <div className="set-picture" data-reveal>
          <img src={"/stills/" + story.key + "-set.webp"} width="1536" height="1024" alt={story.alt} loading="lazy" />
        </div>
        <div className="set-note" data-reveal>
          <img className="set-logo" src={"/clients/" + story.key + ".svg"} alt={story.brand} loading="lazy" />
          <h3>{story.title}</h3>
          <p>{story.brief} {story.shoot}</p>
        </div>
      </article>)}
    </div>
  </section>;
}

function Capabilities() {
  return <section className="edit-services" id="services">
    <div className="wrap">
      <h2 className="edit-heading">Production <span>services</span></h2>
      <div>{services.map(({ name, body }, i) =>
        <div key={name} data-reveal className="scope-row">
          <ServiceArt index={i} />
          <h3>{name}</h3>
          <p>{body}</p>
        </div>)}</div>
    </div>
  </section>;
}

function Request() {
  return <>
    <div className="edit-location" data-reveal>
      <img src="/stills/company.webp" alt="A crew films a car on a mountain road at sunset." loading="lazy" width="1536" height="1024" />
      <small>© {new Date().getFullYear()} Creative Productions</small>
    </div>
    <section className="edit-contact" id="contact" aria-labelledby="contact-title">
      <div className="edit-brief wrap">
        <div data-reveal>
          <h2 className="edit-heading" id="contact-title">What are<br />you filming?</h2>
          <p>A rough idea is enough to start. If you have boards or a shoot date, send them along.</p>
          <a className="text-link" href="mailto:info@creativeproductions.com">info@creativeproductions.com</a>
        </div>
        <InquiryForm />
      </div>
    </section>
  </>;
}

export function Edit() {
  return <main className="edit">
    <Opening />
    <Work curated />
    <SetNotes />
    <Capabilities />
    <Request />
  </main>;
}
