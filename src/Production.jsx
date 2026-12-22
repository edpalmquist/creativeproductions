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
      <h1 className="ts-title">Bring us in <span>on your next shoot.</span></h1>
    </Hero>
    <section className="production-intro" id="intro" aria-label="About Creative Productions">
      <div className="wrap" data-reveal>
        <p>We produce commercials and promos for brands, agencies and networks. We can run the entire shoot or join your director’s team.</p>
        <BidLink />
      </div>
    </section>
  </>;
}

// These photographs illustrate how a team can engage us. They carry no client credit.
const engagements = [
  {
    title: "Full production",
    copy: "Bring us in while the script is still changing. We’ll price the options with you and put the team together. You’ll have a producer to call from the first bid through wrap.",
  },
  {
    title: "Line producing",
    copy: "Already have a director? Keep the people you’ve booked. We’ll bid the work that’s left, hire the rest of the crew and manage the production budget.",
  },
];

function Approach() {
  return <div className="approach wrap" id="approach">
    {engagements.map(({ title, copy }, i) => {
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
