import { useEffect, useRef, useState } from "react";
import { ArrowLeft } from "@phosphor-icons/react/dist/csr/ArrowLeft";
import { ArrowRight } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { LinkSimple } from "@phosphor-icons/react/dist/csr/LinkSimple";
import { X } from "@phosphor-icons/react/dist/csr/X";
import { films, featured, mosaic, Thumbnail } from "./Selection";
import { review } from "./preview";

const fromUrl = () => (review?.films ?? films).find(spot => spot.hash === location.hash);

function SelectedFrame({ film }) {
  return <>
    <img className="edit-image" src={film.poster} alt={film.alt} loading="lazy"
      srcSet={`./images/${film.still}-800.webp 800w, ${film.poster} ${film.width}w`}
      sizes={film.sizes}
      style={{ "--frame-focus": film.focus }} />
    <span className="spot-marks" aria-hidden="true">
      {film.marks.map(name => <img key={name} alt="" data-mark={name}
        loading="lazy" src={`./marks/${name}.png`} />)}
    </span>
  </>;
}

// The original six-film comparison keeps its production notes and sharing tool.
function CopyLink() {
  const [copied, setCopied] = useState("");
  async function share() {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied("Link copied");
    } catch { setCopied(location.href); }
  }
  return <>
    <button type="button" className="link-copy" onClick={share}><LinkSimple size={19} />Copy link</button>
    <span role="status">{copied}</span>
  </>;
}

function Project({ film, onClose, move, curated }) {
  const modal = useRef(null);
  const start = useRef(null);
  useEffect(() => {
    const node = modal.current;
    node.showModal();
    return () => node.close();
  }, []);
  useEffect(() => {
    modal.current.scrollTop = 0;
  }, [film]);
  const title = <div className="film-title" aria-live="polite" aria-atomic="true">
    <p id="film-client">{film.brand}</p>
    <h2 id="film-name">{film.title}</h2>
  </div>;
  const previous = <button type="button" className="icon" onClick={() => move(-1)} aria-label="Previous project"><ArrowLeft size={28} /></button>;
  const next = <button type="button" className="icon" onClick={() => move(1)} aria-label="Next project"><ArrowRight size={28} /></button>;
  const Picture = film.video ? "video" : "img";
  const media = film.video ? {
    src: location.protocol === "file:" ? film.video : "./films/" + film.still + ".mp4",
    poster: film.poster, controls: true, playsInline: true, preload: "none",
    "aria-label": film.brand + " — " + film.title,
  } : { src: film.poster ?? "/stills/" + film.still + ".webp", alt: film.alt };
  return <dialog ref={modal} className="edit-project" aria-labelledby="film-name" aria-describedby="film-client"
    onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    onCancel={e => { e.preventDefault(); onClose(); }}
    onKeyDown={e => {
      if (e.target.tagName === "VIDEO") return;
      if (e.key === "ArrowLeft") move(-1);
      if (e.key === "ArrowRight") move(1);
    }}>
    <article>
      <button type="button" className="icon close-spot" onClick={onClose} aria-label="Close project"><X size={26} /></button>
      <Picture key={film.still} className="edit-master" {...media}
        onTouchStart={e => {
          const controls = film.video && e.touches[0].clientY > e.currentTarget.getBoundingClientRect().bottom - 56;
          start.current = !controls && e.touches.length === 1 ? e.touches[0] : null;
        }}
        onTouchCancel={() => { start.current = null; }}
        onTouchEnd={e => {
          if (!start.current) return;
          const dx = e.changedTouches[0].clientX - start.current.clientX;
          const dy = e.changedTouches[0].clientY - start.current.clientY;
          if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.6)) move(dx < 0 ? 1 : -1);
          start.current = null;
        }} />
      {curated ? <>
        <div className="film-credit">
          {title}
          {(film.role || film.detail) && <div>
            {film.role && <h3>{film.role}</h3>}
            {film.detail && <p>{film.detail}</p>}
          </div>}
        </div>
        <div className="film-actions">
          <CopyLink key={film.hash} />
          {previous}{next}
        </div>
      </> : <div className="film-caption">{previous}{title}{next}</div>}
    </article>
  </dialog>;
}

export function Work({ curated = false }) {
  const [film, setFilm] = useState(fromUrl);
  const [index, setIndex] = useState(() => Boolean(curated && film && !featured.includes(film)));
  const origin = useRef(null);
  const list = review?.films ?? (curated ? (index ? films : featured) : mosaic);
  // The browser ignores focus outside a modal until React removes the dialog.
  useEffect(() => {
    if (film || !origin.current) return;
    origin.current.focus({ preventScroll: true });
    origin.current = null;
  }, [film]);
  useEffect(() => {
    function sync() {
      const next = fromUrl();
      if (curated && next && !featured.includes(next)) setIndex(true);
      if (next && !origin.current) origin.current = document.activeElement.closest(".lineup a");
      setFilm(next);
    }
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [curated]);
  function open(event, spot) {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    origin.current = event.currentTarget;
    history.pushState({ fromGallery: true }, "", spot.hash);
    setFilm(spot);
  }
  function move(n) {
    const current = list.findIndex(spot => spot.hash === film.hash);
    const next = list[(current + n + list.length) % list.length];
    history.replaceState(history.state, "", next.hash);
    setFilm(next);
  }
  function close() {
    if (history.state?.fromGallery) {
      history.back();
    } else {
      origin.current = document.querySelector(`.lineup a[href="${film.hash}"]`);
      history.replaceState(null, "", "#work");
      setFilm(null);
      origin.current?.scrollIntoView({ behavior: "instant", block: "center" });
    }
  }
  return <section id="work" className={curated ? "edit-work" : "work"} aria-label="Work">
    {curated && <div className="work-bar wrap">
      <h2 className="edit-heading">{index ? "Project index" : "Selected work"}</h2>
      <button className="text-link" type="button" aria-controls="lineup" onClick={() => setIndex(!index)}>
        {index ? "Back to featured" : "All " + films.length + " projects"}<ArrowRight size={18} />
      </button>
    </div>}
    <div id="lineup" className={"lineup " + (review ? "mosaic client-selection" : index ? "film-list wrap" : curated ? "film-grid" : "mosaic")}>
      {list.map((spot, i) =>
        <a key={spot.still} href={spot.hash} aria-haspopup="dialog" aria-label={"View " + spot.brand + " — " + spot.title + (spot.category ? ", " + spot.category : "")}
          data-reveal={curated ? undefined : ""} data-still={spot.still} data-shape={spot.shape}
          style={curated ? undefined : { "--delay": (i % 3) * 35 + "ms" }}
          onClick={e => open(e, spot)}>
          {review ? <SelectedFrame film={spot} /> : <Thumbnail film={spot} small={index} curated={curated} />}
          {review ? null : index ? <>
            <strong>{spot.brand}</strong><span>{spot.title}</span><span>{spot.role}</span><ArrowRight size={20} />
          </> : <img className={"client-mark " + spot.still} src={"/clients/" + spot.mark} alt={spot.brand}
              style={{ "--width": spot.width + "%" }} loading="lazy" />}
        </a>)}
    </div>
    {film && <Project film={film} move={move} onClose={close} curated={curated} />}
  </section>;
}
