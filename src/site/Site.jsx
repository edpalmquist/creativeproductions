const email = "info@creativeproductions.com";
const pages = { about: "About", contact: "Contact" };

// Layout studies only. Replace this set together when the client's BTS stills arrive.
export const gallery = [
  ["good-boy-set", "A trainer holds a rubber duck just above the camera to catch a puppy’s eye."],
  ["company", "A crew lines up a car shot on a desert road at sunset."],
  ["stage", "A camera on a soundstage beneath the studio lights."],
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
    <section className="gallery" aria-label="Behind the scenes · illustrative images">
      <div className="ticker">
        {[false, true].map(duplicate =>
          <div className="strip" key={String(duplicate)} aria-hidden={duplicate}>
            {gallery.map(([name, alt]) =>
              <img key={name} src={`/images/${name}.webp`} alt={duplicate ? "" : alt} />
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
