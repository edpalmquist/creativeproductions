const email = "info@creativeproductions.com";
const pages = { about: "About", contact: "Contact" };

// Frames from the fourth cut alternate with illustrative scenes. The last
// value is the horizontal focus point for narrow crops.
export const gallery = [
  ["bts-mascot", "Two crew members crack up as a teammate in a bird mascot head spreads his arms.", 23],
  ["reel-landing", "A man in a suit lands in a cloud of dust on a warehouse floor.", 44],
  ["bts-props", "A prop builder sets a red car on a miniature street lined with pastel storefronts.", 79],
  ["company", "A crew lines up a car shot on a desert road at sunset.", 48],
  ["reel-reaction", "A football fan in a black jersey lets out a yell.", 50],
  ["bts-citrus", "A food stylist uses tweezers to arrange citrus leaves on a bright yellow tabletop.", 65],
  ["bts-reverse-stage", "A beam cuts across the soundstage as the crew sets up a large light.", 94],
  ["reel-gator", "An alligator with its jaws wide open makes a run across a lawn.", 83],
  ["bts-diner", "An actor and a crew member share a laugh in a red diner booth.", 52],
  ["reel-jump", "A stunt performer leaps in front of a shower of sparks.", 50],
  ["good-boy-set", "A trainer holds a rubber duck to catch a puppy’s eye during a bubble bath.", 47],
];

function Header({ page }) {
  return <header>
    <a href="/" aria-label="Creative Productions home" aria-current={page === "home" ? "page" : undefined}>
      <img className="brand" src="/parallax.svg" alt="Creative Productions" width="1882" height="290" />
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

function Home() {
  return <main className="opening">
    <div className="film" aria-hidden="true">
      <img src="/images/opening.webp" fetchPriority="high" alt="" />
      <video muted playsInline loop disablePictureInPicture disableRemotePlayback />
    </div>
    <button className="motion-toggle" hidden>Pause background motion</button>
    <div className="headline">
      <h1>You bring the brief, <span>we’ll make the spot.</span></h1>
      <BidLink />
    </div>
  </main>;
}

function About() {
  return <main className="about">
    <div className="introduction">
      <h1>About us</h1>
      <p>We produce commercials and promos for brands, agencies and networks. A perfectly timed double take can make a spot just as memorable as a full-scale stunt. We love shooting both.</p>
      <BidLink />
    </div>
    <section className="gallery" aria-label="Behind the scenes and on screen">
      <div className="ticker" style={{ "--frames": gallery.length }}>
        {[false, true].map(duplicate =>
          <div className="strip" key={String(duplicate)} aria-hidden={duplicate}>
            {gallery.map(([name, alt, focus]) =>
              <figure key={name}>
                <img src={`/images/${name}.webp`} alt={duplicate ? "" : alt}
                  style={{ objectPosition: `${focus}% center` }} />
                <figcaption>{name.startsWith("reel-") ? "Reel still" : "Set illustration"}</figcaption>
              </figure>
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
