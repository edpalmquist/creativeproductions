import { useEffect, useRef, useState } from "react";
import { List } from "@phosphor-icons/react/dist/csr/List";
import { X } from "@phosphor-icons/react/dist/csr/X";
import { boldNav, cue, isEdit, logo, reel, review, showWork, touchPreview } from "./preview";

const pageLinks = [
  ["About", "#intro"],
  ["Work", "#work"],
  ["Services", "#services"],
  ["Case Studies", "#stories"],
  ["Contact", "#contact"],
].filter(([, href]) => showWork || href !== "#work");
const portraitQuery = "(max-aspect-ratio: 4/5)";

function Brand({ home = false }) {
  const mark = <img className={"brand " + logo} src={review ? "./parallax.svg" : "/identity/" + logo + ".svg"} alt="Creative Productions" />;
  return home ? <a href="#home" aria-label="Creative Productions home">{mark}</a> : mark;
}

function Navigation({ close, links }) {
  return <nav aria-label="Main">{links.map(([label, href]) =>
    <a key={href} href={href} onClick={close}>{label}</a>
  )}</nav>;
}

function Header({ links = pageLinks }) {
  const menu = useRef(null);
  const close = () => menu.current.close();
  useEffect(() => {
    const wide = matchMedia("(min-width: 761px)");
    const reset = () => { if (wide.matches && menu.current.open) close(); };
    wide.addEventListener("change", reset);
    return () => wide.removeEventListener("change", reset);
  }, []);
  return <header className={boldNav ? "bold-menu" : undefined}>
    <Brand home />
    <Navigation links={links} />
    <button className="open-menu" aria-label="Open menu" aria-haspopup="dialog" onClick={() => menu.current.showModal()}>
      <List size={33} weight="light" />
    </button>
    <dialog className="mobile-menu" aria-label="Site navigation" ref={menu}>
      <div className="menu-bar">
        <Brand />
        <button className="icon" aria-label="Close menu" onClick={close}><X size={32} weight="light" /></button>
      </div>
      <Navigation links={links} close={close} />
    </dialog>
  </header>;
}

function BackgroundFilm({ motion, onToggle }) {
  const film = useRef(null);
  useEffect(() => {
    const video = film.current;
    const narrow = matchMedia(portraitQuery);
    const small = matchMedia("(max-width: 760px)");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    function playback() {
      if (!motion || reduced.matches || navigator.connection?.saveData || document.hidden || !visible) {
        video.pause();
        return;
      }
      const source = review ? "./hero.mp4" : reel === "portrait" && narrow.matches ? "/reel-portrait.mp4"
        : small.matches ? "/reel-small.mp4" : "/reel-landscape.mp4";
      if (video.getAttribute("src") !== source) {
        video.classList.remove("playing");
        video.src = source;
      }
      video.muted = true;
      video.play().catch(() => { /* The matching still stays visible if autoplay is unavailable. */ });
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      playback();
    });
    observer.observe(video);
    document.addEventListener("visibilitychange", playback);
    narrow.addEventListener("change", playback);
    small.addEventListener("change", playback);
    reduced.addEventListener("change", playback);
    return () => {
      document.removeEventListener("visibilitychange", playback);
      narrow.removeEventListener("change", playback);
      small.removeEventListener("change", playback);
      reduced.removeEventListener("change", playback);
      observer.disconnect();
      video.pause();
    };
  }, [motion]);

  return <>
    <div className="background-film" aria-hidden="true">
      <picture>
        {reel === "portrait" && <source media={portraitQuery} srcSet="/stills/portrait.webp" />}
        <img fetchPriority="high" src={review ? "./images/opening.webp" : "/stills/coast.webp"} alt="" />
      </picture>
      <video ref={film} autoPlay muted loop playsInline disablePictureInPicture disableRemotePlayback
        onPlaying={e => e.currentTarget.classList.add("playing")}
        onError={e => e.currentTarget.classList.remove("playing")} />
    </div>
    {onToggle && <button className="motion-toggle" aria-pressed={!motion} onClick={onToggle}>
      {!motion ? "Resume background motion" : "Pause background motion"}
    </button>}
  </>;
}

function ScrollCue() {
  return <a className="scroll-cue" href="#intro" aria-label="Explore Creative Productions">
    <span className="cue" data-cue={cue} data-touch={touchPreview ? "" : undefined} aria-hidden="true"><span /></span>
  </a>;
}

export function Hero({ links, motion, children }) {
  // The comparison has an external pause control in its introduction.
  const [playing, setPlaying] = useState(true);
  const running = motion ?? playing;
  return <section className="hero" data-reel={reel} id="home" aria-label="Creative Productions"
    style={{ "--cue-state": running ? "running" : "paused" }}>
    <BackgroundFilm motion={running} onToggle={motion == null ? () => setPlaying(value => !value) : undefined} />
    <Header links={links} />
    {children ?? (isEdit
      ? <h1>Commercials <span>&amp; promos</span></h1>
      : <h1>You bring the brief. <span>We’ll make the spot.</span></h1>)}
    <ScrollCue />
  </section>;
}
