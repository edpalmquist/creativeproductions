const find = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];

const study = find(".study");
study.addEventListener("click", () => {
  const apart = study.getAttribute("aria-pressed") !== "true";
  study.setAttribute("aria-pressed", apart);
  study.querySelector(".study-action span").textContent = apart ? "Bring together" : "Pull apart";
});
const reverse = find(".reverse");
reverse.addEventListener("click", () => {
  reverse.setAttribute("aria-pressed", find(".scale").classList.toggle("flipped"));
});

const viewer = find(".viewer");
const stage = find(".stage");
const frames = all("[data-frame]");
const treatments = all(".treatment button");
const dialog = find("dialog");
const swap = find(".switch");
const object = find(".object");
const goods = [...new Map(all("[data-photo]").map(button => [button.dataset.photo, button])).values()];
const credit = find(".credit");
let frame = 0;
let product = 0;
let showingFrames = false;

function setFrame(index) {
  frame = (index + frames.length) % frames.length;
  const selected = frames[frame];
  frames.forEach(item => item.setAttribute("aria-pressed", item === selected));
  const image = stage.querySelector("img");
  image.alt = selected.querySelector("img").alt;
  image.srcset = selected.dataset.srcset;
  image.src = "/branding/" + selected.dataset.frame + ".webp";
  stage.dataset.frameName = selected.dataset.frame;
  stage.setAttribute("aria-label", "Enlarge " + selected.dataset.title);
  find(".position").textContent = (frame + 1) + " / " + frames.length;
  keepShotVisible();
}

// A thumbnail may still be on screen after the logo above it has scrolled out.
function keepShotVisible() {
  if (dialog.open) return;
  const bounds = stage.getBoundingClientRect();
  if (bounds.top < -2 || bounds.bottom > window.innerHeight + 2) {
    const fits = viewer.getBoundingClientRect().height <= window.innerHeight;
    (fits ? viewer : stage).scrollIntoView({ block: "center" });
  }
}

function setStyle(style) {
  viewer.dataset.style = style;
  treatments.forEach(button => button.setAttribute("aria-pressed", button.dataset.style === style));
  swap.textContent = style === "full" ? "Show symbol" : "Show full logo";
  if (dialog.open && showingFrames) object.firstElementChild.dataset.style = style;
  keepShotVisible();
}
swap.addEventListener("click", () => setStyle(viewer.dataset.style === "full" ? "symbol" : "full"));

function updateDialog() {
  const item = showingFrames ? frames[frame] : goods[product];
  const image = new Image();
  image.alt = item.querySelector("img").alt;
  if (showingFrames) {
    // Keep the exact same position and logo treatment in the enlarged view.
    const shot = document.createElement("div");
    shot.className = "big-shot";
    shot.dataset.frameName = item.dataset.frame;
    shot.dataset.style = viewer.dataset.style;
    image.className = "still";
    image.src = "/branding/" + item.dataset.frame + ".webp";
    shot.append(image, credit.cloneNode(true));
    object.replaceChildren(shot);
  } else {
    image.src = item.querySelector("img").src;
    object.replaceChildren(image);
  }
  find(".caption").textContent = item.dataset.title;
  find(".index").textContent = showingFrames
    ? find(".position").textContent
    : (product + 1) + " / " + goods.length;
}

function openView(mode, index = 0) {
  showingFrames = mode === "frames";
  swap.hidden = !showingFrames;
  product = index;
  updateDialog();
  dialog.showModal();
}
function step(delta) {
  if (dialog.open && !showingFrames) {
    product = (product + delta + goods.length) % goods.length;
  } else {
    setFrame(frame + delta);
  }
  if (dialog.open) updateDialog();
}

all("[data-photo]").forEach(button => button.addEventListener("click", () => {
  openView("crew", goods.findIndex(item => item.dataset.photo === button.dataset.photo));
}));
stage.addEventListener("click", () => openView("frames"));
frames.forEach((button, i) => button.addEventListener("click", () => setFrame(i)));
treatments.forEach(button => button.addEventListener("click", () => setStyle(button.dataset.style)));
all("[data-step]").forEach(button => button.addEventListener("click", () => step(Number(button.dataset.step))));
find(".close").addEventListener("click", () => dialog.close());
object.addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => object.replaceChildren());

function handleArrows(event) {
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  step(event.key === "ArrowLeft" ? -1 : 1);
  if (event.target.hasAttribute("data-frame")) frames[frame].focus({ preventScroll: true });
}
viewer.addEventListener("keydown", handleArrows);
dialog.addEventListener("keydown", handleArrows);

// Leave vertical scrolling and pinch zoom to the browser. Suppress the click
// from a swipe so that changing frames doesn't also open or close the viewer.
for (const target of [stage, object]) {
  let start;
  let swiped = false;
  target.addEventListener("touchstart", event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
    swiped = false;
  }, { passive: true });
  target.addEventListener("touchend", event => {
    if (!start || event.touches.length) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > Math.max(42, 1.5 * Math.abs(dy))) {
      swiped = true;
      step(dx < 0 ? 1 : -1);
    }
  }, { passive: true });
  target.addEventListener("click", event => {
    if (swiped && event.detail) {
      event.stopImmediatePropagation();
      event.preventDefault();
      swiped = false;
    }
  }, true);
}
