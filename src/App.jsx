import { useEffect, useLayoutEffect } from "react";
import { Hero } from "./Hero";
import { Work } from "./Work";
import { services } from "./content";
import { ServiceArt } from "./ServiceArt";
import { Stories } from "./Stories";
import { Testimonials } from "./Testimonials";
import { isEdit, isProduction, review, showSamples, showWork } from "./preview";
import { Edit } from "./Edit";
import { Production } from "./Production";
import { InquiryForm } from "./InquiryForm";

// Reveal once, just before entry. Revisiting a project should feel immediate.
function useReveals() {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const waiting = !entry.isIntersecting && entry.boundingClientRect.top > 0;
        entry.target.classList.toggle("waiting", waiting);
        if (!waiting) observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px 80px 0px" });
    document.querySelectorAll("[data-reveal]").forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, []);
}

function Services() {
  return <section id="services" aria-label="Production services" className="wrap services">
    {services.map(({ name, body }, i) => {
      return <div key={name} data-reveal>
        <div>
          <ServiceArt index={i} />
          <h2>{name}</h2>
          <p>{body}</p>
        </div>
      </div>;
    })}
  </section>;
}

function Intro() {
  return <section className="intro" id="intro" aria-label="About Creative Productions" data-reveal>
    <p>We produce commercials and promos for brands, agencies and networks. A perfectly timed double take can make a spot just as memorable as a full-scale stunt. We love shooting both.</p>
    <a className={review ? "button bid-button" : "text-link"} href="#bid">Request a bid</a>
  </section>;
}

function ClientCredits() {
  return <section id="clients" aria-label="Brands featured in our producers’ previous work">
    <ul className="wrap credit-marks" data-reveal>
      {review.credits.map(([mark, brand, size]) =>
        <li key={mark} style={{ "--logo-width": size + "%" }}>
          <img src={"./marks/" + mark + ".png"} alt={brand} loading="lazy" />
        </li>
      )}
    </ul>
  </section>;
}

function Contact() {
  const email = "info@creativeproductions.com";
  return <section id="contact" className="contact" aria-labelledby="contact-title">
    <div className="on-location" data-reveal>
      <img src={review ? "./images/company.webp" : "/stills/company.webp"} alt="A film crew lines up a car shot on a mountain road at sunset."
        width="1536" height="1024" loading="lazy" />
    </div>
    <div className="contact-panel" id="bid" tabIndex={-1} data-reveal>
      <h2 className={isProduction ? "ts-title" : undefined} id="contact-title">{review ? "Request a bid" : "Get in touch"}</h2>
      {isProduction
        ? <p>A rough brief is enough to start. If you have shoot dates or a budget range, include those too. <span>Email your boards to <a href={"mailto:" + email}>{email}</a>.</span></p>
        : <p>Send your brief to <a href={"mailto:" + email}>{email}</a> <span>or tell us what you have in mind below.</span></p>}
      <InquiryForm />
    </div>
    <small>© {new Date().getFullYear()} Creative Productions</small>
  </section>;
}

export function App() {
  // The browser may try the fragment before React mounts the destination.
  useLayoutEffect(() => {
    if (location.hash && !window.scrollY) {
      const id = location.hash.slice(1);
      // Earlier testimonial preview links pointed at the retired About panel.
      const destination = id === "about" ? (showSamples ? "testimonials" : "intro") : id;
      document.getElementById(destination)?.scrollIntoView({ behavior: "instant" });
    }
  }, []);
  useReveals();
  if (isEdit) return <Edit />;
  if (isProduction) return <Production services={<Services />} contact={<Contact />} />;
  return <main>
    <Hero />
    <Intro />
    {showWork ? <Work /> : review && <ClientCredits />}
    <Services />
    <Stories />
    {showSamples && <Testimonials />}
    <Contact />
  </main>;
}
