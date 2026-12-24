const find = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");

const idea = find(".idea");
const letters = find(".letters");
let pending = false;

// Tie the two paths to scroll position, so reversing mid-motion immediately
// unwinds the same move. The drawing sits below the story on narrow screens.
function positionLetters() {
  pending = false;
  if (reduced.matches) {
    letters.style.removeProperty("--apart");
    return;
  }
  const rect = letters.getBoundingClientRect();
  const center = rect.top + rect.height / 2;
  const height = window.innerHeight;
  const start = height * .92;
  const finish = Math.min(height * .70, Math.max(height * .5, center - idea.getBoundingClientRect().top));
  const t = Math.min(1, Math.max(0, (center - finish) / (start - finish)));
  const apart = (t * t * (3 - 2 * t)).toFixed(4);
  if (letters.style.getPropertyValue("--apart") !== apart) letters.style.setProperty("--apart", apart);
}

function scheduleLetters() {
  if (!pending && !reduced.matches) {
    pending = true;
    requestAnimationFrame(positionLetters);
  }
}
positionLetters();
window.addEventListener("scroll", scheduleLetters, { passive: true });
window.addEventListener("resize", scheduleLetters);
window.addEventListener("pageshow", scheduleLetters);
new ResizeObserver(scheduleLetters).observe(idea);

// Play each supporting entrance once. Only the letter study scrubs in reverse.
const entrances = new Map();
const observer = new IntersectionObserver(entries => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    observer.unobserve(target);
    const { transform, delay } = entrances.get(target);
    entrances.delete(target);
    if (reduced.matches) continue;
    target.animate(
      [{ opacity: 0, transform }, { opacity: 1, transform: "none" }],
      { duration: 760, delay, easing: "cubic-bezier(.22,.72,.2,1)", fill: "backwards" },
    );
  }
});

function enter(selector, transform, delay = 0, stagger = 0) {
  all(selector).forEach((element, index) => {
    entrances.set(element, { transform, delay: delay + index * stagger });
    observer.observe(element);
  });
}
enter(".story, .lead h2", "translateX(max(-4vw, -42px))");
enter(".lead p, .paper-copy", "translateX(min(4vw, 42px))", 80);
enter(".proofs .logo", "scale(.87)", 40, 90);
enter(".size-layout > div:first-child, .endcard h2", "translateY(26px)");
enter(".sizes figure", "translateY(22px)", 0, 70);
enter(".stage", "translateY(20px) scale(.975)");
enter(".wardrobe img", "scale(1.1)", 0, 75);
enter(".cards img, .pens img", "scale(1.085)");
enter(".endcard .logo", "translateY(16px) scale(.94)", 110);
reduced.addEventListener("change", () => {
  positionLetters();
  if (reduced.matches) find("main").getAnimations({ subtree: true }).forEach(animation => animation.cancel());
});

const reverse = find(".reverse");
reverse.addEventListener("click", () => {
  reverse.setAttribute("aria-pressed", find(".scale").classList.toggle("flipped"));
});

const viewer = find(".viewer");
const stage = find(".stage");
const frames = all("[data-frame]");
const treatments = all(".treatment button");
let frame = 0;

function keepShotVisible() {
  const bounds = viewer.getBoundingClientRect();
  if (bounds.height <= window.innerHeight && (bounds.top < -2 || bounds.bottom > window.innerHeight + 2)) {
    viewer.scrollIntoView({ block: "center" });
  }
}

function setFrame(index, focus = false) {
  frame = (index + frames.length) % frames.length;
  frames.forEach((tab, i) => {
    tab.setAttribute("aria-selected", i === frame);
    tab.tabIndex = i === frame ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).setAttribute("aria-hidden", i !== frame);
  });
  if (focus) frames[frame].focus({ preventScroll: true });
  keepShotVisible();
}

frames.forEach((tab, i) => tab.addEventListener("click", () => setFrame(i)));
treatments.forEach(button => button.addEventListener("click", () => {
  viewer.dataset.style = button.dataset.style;
  treatments.forEach(item => item.setAttribute("aria-pressed", item === button));
  keepShotVisible();
}));

find(".strip").addEventListener("keydown", event => {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  const destinations = { ArrowLeft: frame - 1, ArrowRight: frame + 1, Home: 0, End: frames.length - 1 };
  if (!Object.hasOwn(destinations, event.key)) return;
  event.preventDefault();
  setFrame(destinations[event.key], true);
});

// A horizontal swipe changes the frame without trapping vertical scroll or pinch zoom.
let start;
stage.addEventListener("touchstart", event => {
  start = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
stage.addEventListener("touchend", event => {
  if (!start || event.touches.length) return;
  const end = event.changedTouches[0];
  const dx = end.clientX - start.clientX;
  const dy = end.clientY - start.clientY;
  start = null;
  if (Math.abs(dx) > Math.max(42, 1.5 * Math.abs(dy))) setFrame(frame + (dx < 0 ? 1 : -1));
}, { passive: true });
