const email = "info@creativeproductionsinc.com";
const pages = { about: "About", contact: "Contact" };

// Source dimensions preserve native framing before each image loads.
export const gallery = [
  ["enhanced-fireworks", "Rey Mysterio leaps in front of a fan of fireworks.", 1671, 941],
  ["bts-last-looks", "An actor stifles a laugh during a makeup touch-up.", 1086, 1448],
  ["enhanced-moat", "An alligator scrambles out of a pond and across the lawn.", 1672, 941],
  ["bts-rigging", "A crew member secures a large diffusion frame overhead.", 1086, 1448],
  ["company", "A crew lines up a car shot on a desert road at sunset.", 1536, 1024],
  ["bts-pool", "A stylist nudges a pink inflatable flamingo into position in the pool.", 1086, 1448],
  ["reel-landing", "A man in a suit lands in a cloud of dust on a warehouse floor.", 1920, 1080],
  ["good-boy-set", "A trainer holds a rubber duck to catch a puppy’s eye during a bubble bath.", 1536, 1024],
];

function describeFrame(name, alt) {
  if (name.startsWith("reel-")) return `Reel still. ${alt}`;
  if (name.startsWith("enhanced-")) return `AI-enhanced commercial still. ${alt}`;
  return `Set illustration. ${alt}`;
}

function Header({ page, brand }) {
  return <header>
    <a href="/" aria-label="Creative Productions home" aria-current={page === "home" ? "page" : undefined}>
      {brand ?? <img className="brand" src="/creative-productions.svg" alt="Creative Productions" width="1763" height="290" />}
    </a>
    <nav aria-label="Main">
      {Object.entries(pages).map(([key, title]) =>
        <a key={key} href={`/${key}/`} aria-current={page === key ? "page" : undefined}>{title}</a>
      )}
    </nav>
  </header>;
}

function BidLink() {
  return <a className="button" href="/contact/">Request a bid</a>;
}

function Home({ action }) {
  return <main className="opening">
    <div className="film" aria-hidden="true">
      <img src="/images/opening.webp" fetchPriority="high" alt="" />
      <video muted playsInline loop disablePictureInPicture disableRemotePlayback />
    </div>
    <button className="motion-toggle" hidden>Pause background motion</button>
    <div className="headline">
      <h1>You bring the brief, <span>we’ll make the spot.</span></h1>
      {action ?? <BidLink />}
    </div>
  </main>;
}

// Use the same hero as the main site. The gallery supplies the selected
// vector before the dialog opens and the CTA takes the place of the bid link.
export function LogoPreview() {
  // Start focus on the preview so the CTA only shows its focus ring on Tab.
  return <dialog className="logo-preview" data-page="home" aria-label="Homepage preview" autoFocus>
    <Header page="home" brand={<svg className="brand" fill="currentColor" aria-hidden="true"><use /></svg>} />
    <Home action={<button type="button" className="button" id="back">Back to logo gallery</button>} />
  </dialog>;
}

function About() {
  // At a shared height, the sum of the aspect ratios determines the loop distance.
  const stripRatio = gallery.reduce((sum, [, , width, height]) => sum + width / height, 0);
  return <main className="about">
    <div className="introduction">
      <h1>About us</h1>
      <p>We produce commercials and promos for brands, agencies and networks. A perfectly timed double take can make a spot just as memorable as a full-scale stunt. We love shooting both.</p>
      <BidLink />
    </div>
    <section className="gallery" aria-label="Behind the scenes and on screen">
      <div className="ticker" style={{ "--strip-ratio": stripRatio }}>
        {[false, true].map(duplicate =>
          <div className="strip" key={String(duplicate)} aria-hidden={duplicate}>
            {gallery.map(([name, alt, width, height]) =>
              <img key={name} src={`/images/${name}.webp`} width={width} height={height}
                style={{ "--ratio": width / height }}
                alt={duplicate ? "" : describeFrame(name, alt)} />
            )}
          </div>
        )}
      </div>
    </section>
  </main>;
}

function Contact() {
  return <main className="bid">
    <div>
      <h1>Request a bid</h1>
      <p>Tell us what you’re making and when you need it. If you have a budget range in mind, include that too.</p>
      <a className="email" href={`mailto:${email}`}>{email}</a>
    </div>
    <div className="inquiry">
      <form name="contact" method="POST" data-netlify="true" data-netlify-honeypot="bot-field">
        <label hidden>Leave this blank<input name="bot-field" tabIndex={-1} autoComplete="off" /></label>
        <label><span className="sr-only">Your name</span>
          <input required name="name" placeholder="Name" autoComplete="name" maxLength={100} pattern=".*\S.*" />
        </label>
        <label><span className="sr-only">Email address</span>
          <input required name="email" placeholder="Email" type="email" autoComplete="email" maxLength={254} />
        </label>
        <label><span className="sr-only">Tell us about your project</span>
          <textarea required rows="3" name="message" placeholder="Tell us about your project" maxLength={4000} />
        </label>
        <button className="button" type="submit">Send us a message</button>
      </form>
      <p className="response" role="status" tabIndex={-1}></p>
    </div>
  </main>;
}

export function Site({ page, year }) {
  return <>
    <Header page={page} />
    {page === "contact" ? <Contact /> : page === "about" ? <About /> : <Home />}
    <footer><small>© {year} Creative Productions</small></footer>
  </>;
}
