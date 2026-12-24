import { playReel } from "../../site/reel.js";

const dialog = document.querySelector(".logo-preview");
const brand = dialog.querySelector(".brand");
const tiles = [...document.querySelectorAll("[data-open]")];
const reverse = document.querySelector("#reverse");
const syncReel = playReel(dialog.querySelector("video"), () => dialog.open);
let current = 0;

reverse.addEventListener("click", () => {
  const light = document.documentElement.classList.toggle("reverse");
  reverse.setAttribute("aria-pressed", String(light));
});

// Reuse the tile's exact vector and proportions. Switching the artwork
// leaves the video, headline, and current playback position alone.
function select(index) {
  current = (index + tiles.length) % tiles.length;
  const tile = tiles[current];
  const svg = tile.querySelector("svg");
  brand.setAttribute("viewBox", svg.getAttribute("viewBox"));
  brand.querySelector("use").setAttribute("href", svg.querySelector("use").getAttribute("href"));
  dialog.setAttribute("aria-label", "Homepage preview with logo " + tile.dataset.open);
}

function open(index) {
  select(index);
  if (!dialog.open) {
    dialog.showModal();
    // Some browsers focus the first link even with autofocus on the dialog.
    // Keep the artwork and CTA neutral until the visitor tabs to a control.
    dialog.focus({ preventScroll: true });
    dialog.scrollTop = 0;
    syncReel();
  }
}

// One history entry for the entire visit to the reel. The shared URL
// always opens the overview and Back never walks through all nine choices.
tiles.forEach((tile, index) => tile.addEventListener("click", () => {
  history.pushState({ logo: index }, "");
  open(index);
}));

function step(by) {
  select(current + by);
  history.replaceState({ logo: current }, "");
}

function restore() {
  const index = history.state?.logo;
  if (Number.isInteger(index) && tiles[index]) {
    open(index);
  } else if (dialog.open) {
    dialog.close();
    syncReel();
    tiles[current].focus({ preventScroll: true });
  }
}
window.addEventListener("popstate", restore);
dialog.querySelector("#back").addEventListener("click", () => history.back());
dialog.addEventListener("cancel", event => {
  event.preventDefault();
  history.back();
});
dialog.addEventListener("keydown", event => {
  if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    step(event.key === "ArrowRight" ? 1 : -1);
  }
});

let gesture;
dialog.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0 || event.target.closest("button, a")) return;
  gesture = event;
  dialog.setPointerCapture(event.pointerId);
});
dialog.addEventListener("pointerup", event => {
  if (gesture?.pointerId !== event.pointerId) return;
  const dx = event.clientX - gesture.clientX;
  const dy = event.clientY - gesture.clientY;
  if (Math.abs(dx) > Math.max(40, 1.6 * Math.abs(dy))) step(dx < 0 ? 1 : -1);
  gesture = null;
});
dialog.addEventListener("pointercancel", () => { gesture = null; });
restore();
