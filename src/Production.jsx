import { Hero } from "./Hero";
import { Work } from "./Work";
import { showWork } from "./preview";
import { stories } from "./Stories";

const links = [
  ["About", "#intro"],
  ["Work", "#work"],
  ["Services", "#services"],
  ["Contact", "#bid"],
].filter(([, href]) => showWork || href !== "#work");

function BidLink() {
  return <a className="ts-button" href="#bid">Request a bid</a>;
}

function Start() {
  return <>
    <Hero links={links}>
      <h1 className="ts-title">Let’s make <span>your next spot.</span></h1>
    </Hero>
    <section className="production-intro" id="intro" aria-label="About Creative Productions">
      <div className="wrap" data-reveal>
        <p>We produce commercials and promos for brands, agencies and networks.</p>
        <BidLink />
      </div>
    </section>
  </>;
}

// These photographs illustrate our approach. They carry no client credit.
const stages = [
  {
    title: "The brief",
    copy: "Send us your script, your boards or just a few lines about the idea. Who do you want to reach? What do you want them to remember?",
  },
  {
    title: "Full production",
    copy: "We cast the spot, find the locations and bring the crew together to film it. You’ll have a producer to call from the first bid through wrap.",
  },
];

function Approach() {
  return <div className="approach wrap" id="approach">
    {stages.map(({ title, copy }, i) => {
      const { key, alt } = stories[i];
      return <section key={key} aria-labelledby={key + "-scope"}>
        <div className="scope-picture" data-reveal>
          <img src={"/stills/" + key + "-set.webp"} alt={alt} width="1536" height="1024" loading="lazy" />
        </div>
        <div className="scope-description" data-reveal>
          <h2 className="ts-title" id={key + "-scope"}>{title}</h2>
          <p>{copy}</p>
        </div>
      </section>;
    })}
  </div>;
}

export function Production({ services, contact }) {
  return <main className="production">
    <Start />
    {showWork && <Work />}
    <div className="production-scope">
      {services}
      <div className="wrap"><BidLink /></div>
    </div>
    <div className="production-paper">
      <Approach />
    </div>
    {contact}
  </main>;
}
