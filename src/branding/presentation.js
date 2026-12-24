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

reduced.addEventListener("change", positionLetters);

// Use a single clock for all four labels. Only the visible numbers change.
function animateSizes() {
  if (reduced.matches) return;
  const counters = all(".sizes [data-count]").map(node => ({ node, size: Number(node.dataset.count) }));
  const labels = all(".sizes figcaption");
  function render(progress) {
    for (const { node, size } of counters) {
      const value = String(Math.floor(size * progress));
      if (node.textContent !== value) node.textContent = value;
    }
  }

  let animation;
  const trigger = new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio < .75) return;
    trigger.disconnect();
    for (const label of labels) label.style.removeProperty("opacity");
    const start = performance.now();
    function tick(now) {
      const t = Math.max(0, Math.min(1, (now - start) / 1350));
      render(t * (1.5 - .5 * t));
      if (t < 1) animation = requestAnimationFrame(tick);
    }
    animation = requestAnimationFrame(tick);
  }, { threshold: .75 });
  render(0);
  for (const label of labels) label.style.opacity = "0";
  trigger.observe(labels[0]);
  reduced.addEventListener("change", () => {
    trigger.disconnect();
    cancelAnimationFrame(animation);
    for (const label of labels) label.style.removeProperty("opacity");
    render(1);
  }, { once: true });
}
animateSizes();

const reverse = find(".reverse");
reverse.addEventListener("click", () => {
  reverse.setAttribute("aria-pressed", find(".scale").classList.toggle("flipped"));
});

const viewer = find(".viewer");
const stage = find(".stage");
const playback = find(".playback");
const dots = find(".dots");
const frames = all("[data-frame]");
const treatments = all(".treatment button");
let frame = 0;
let inView = false;
let playing = !reduced.matches;
let timer;

function scheduleFrame() {
  clearTimeout(timer);
  if (!playing || !inView || document.hidden || viewer.querySelector(".dots :focus-visible, .treatment :focus-visible")) return;
  timer = setTimeout(() => setFrame(frame + 1), 5000);
}

function setPlaying(value) {
  playing = value;
  playback.setAttribute("aria-label", playing ? "Pause slideshow" : "Play slideshow");
  scheduleFrame();
}

function setFrame(index, focus = false) {
  frame = (index + frames.length) % frames.length;
  frames.forEach((tab, i) => {
    tab.setAttribute("aria-selected", i === frame);
    tab.tabIndex = i === frame ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).setAttribute("aria-hidden", i !== frame);
  });
  if (focus) frames[frame].focus({ preventScroll: true });
  scheduleFrame();
}

// Start each viewing with a full interval. Slide changes never scroll the page.
new IntersectionObserver(([entry]) => {
  inView = entry.intersectionRatio >= .5;
  scheduleFrame();
}, { threshold: .5 }).observe(stage);
document.addEventListener("visibilitychange", scheduleFrame);
viewer.addEventListener("focusin", scheduleFrame);
viewer.addEventListener("focusout", scheduleFrame);
reduced.addEventListener("change", () => setPlaying(!reduced.matches));
setPlaying(playing);

frames.forEach((tab, i) => tab.addEventListener("click", () => setFrame(i)));
treatments.forEach(button => button.addEventListener("click", () => {
  viewer.dataset.style = button.dataset.style;
  treatments.forEach(item => item.setAttribute("aria-pressed", item === button));
  scheduleFrame();
}));

dots.addEventListener("keydown", event => {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  const destinations = { ArrowLeft: frame - 1, ArrowRight: frame + 1, Home: 0, End: frames.length - 1 };
  if (!Object.hasOwn(destinations, event.key)) return;
  event.preventDefault();
  setFrame(destinations[event.key], true);
});

// Tap to pause. A swipe switches shots without also toggling playback.
let start;
let swiped = false;
playback.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0) return;
  playback.setPointerCapture(event.pointerId);
  clearTimeout(timer);
  start = event;
  swiped = false;
});
playback.addEventListener("pointerup", event => {
  if (start?.pointerId !== event.pointerId) return;
  const dx = event.clientX - start.clientX;
  const dy = event.clientY - start.clientY;
  start = null;
  swiped = Math.abs(dx) > Math.max(36, 1.5 * Math.abs(dy));
  if (swiped) setFrame(frame + (dx < 0 ? 1 : -1));
  else scheduleFrame();
});
playback.addEventListener("pointercancel", () => {
  start = null;
  scheduleFrame();
});
playback.addEventListener("click", event => {
  if (!swiped || event.detail === 0) setPlaying(!playing);
  swiped = false;
});
