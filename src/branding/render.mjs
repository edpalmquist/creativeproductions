import { build } from "esbuild";
import { copyFileSync, mkdirSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { basename } from "node:path";

// Use a short, explicit list so the original spots and private boards stay local.
const frames = [
  ["puppy", "Puppy Bowl", "A puppy races down a hallway with the remote in its mouth."],
  ["landing", "Brother vs. Brother", "A man in a suit lands in a cloud of dust, his blue tie flying."],
  ["moat", "Moat", "An alligator emerges from the water onto a sunny front lawn."],
  ["game", "Game Day", "A baby in a football jersey looks at the camera over a spoonful of food."],
  ["leap", "Surprise Party", "Rey Mysterio leaps in front of a fan of white fireworks."],
  ["pool", "Mar-Knows", "Dan Marino looks up from his chair beside a sunlit pool."],
];

const goods = {
  shirt: ["Crew shirt", "A crew member adjusting a light stand in a plum shirt with the full white Creative Productions logo across the back."],
  cap: ["Crew cap", "A cream cap embroidered with the plum symbol on a black equipment case."],
  bottle: ["Water bottle", "A white water bottle with the plum symbol and a matching cap on set."],
  cards: ["Business cards", "Two stacks of textured business cards, the white symbol on plum and the name printed in plum on white."],
  pens: ["Pens", "White and plum pens with contrasting symbols beside the clips."],
};

const icons = {
  down: "M12 3v18m-8-8 8 8 8-8",
  up: "M12 21V3M4 11l8-8 8 8",
  next: "M3 12h18m-8-8 8 8-8 8",
  prev: "M21 12H3m8-8-8 8 8 8",
  spread: "M10 12H2m5-5-5 5 5 5m7-5h8m-5-5 5 5-5 5",
  join: "M1 12h9m-5-5 5 5-5 5m18-5h-9m5-5-5 5 5 5",
  expand: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  close: "M4 4l16 16M20 4 4 20",
  reverse: "M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20ZM12 2v20",
};
const icon = name => `<svg class="icon i-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65" aria-hidden="true"><path d="${icons[name]}"/>${name === "reverse" ? '<path fill="currentColor" stroke="none" d="M12 2a10 10 0 1 0 0 20Z"/>' : ""}</svg>`;

const svg = 'xmlns="http://www.w3.org/2000/svg"';
const boxes = { mark: "60 8 214 274", lettering: "402 0 1480 290", logo: "119 0 1763 290" };
const artwork = (name, extra = "") => `<svg class="${name}" viewBox="${boxes[name]}" fill="currentColor" aria-hidden="true" ${extra}><use href="#art-${name}"/></svg>`;

function originals(m3, lettering) {
  return `<svg ${svg} width="0" height="0" class="originals" aria-hidden="true">
    <defs>
      <path id="art-mark" fill-rule="evenodd" d="${m3.d}"/>
      <g id="art-lettering">${lettering}</g>
      <g id="art-logo"><use href="#art-mark" transform="translate(${m3.trim / 2} 0)"/><use href="#art-lettering"/></g>
    </defs>
  </svg>`;
}

function shotSource(stem) {
  return `/branding/${stem}-small.webp 1280w, /branding/${stem}.webp 3840w`;
}

function photo(name, cover = false) {
  const [label, alt] = goods[name];
  const size = name === "pens" ? 'width="1536" height="1024"' : 'width="1122" height="1402"';
  return `<button type="button" class="photo ${name}${cover ? " cover-photo" : ""}" data-photo="${name}" data-title="${label}" aria-label="Enlarge ${label.toLowerCase()}" aria-haspopup="dialog">
      <img src="/branding/${name}.webp" ${size} alt="${alt}" ${cover ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>
      <span class="zoom">${icon("expand")}</span>
    </button>`;
}

function page(m3, lettering, fonts, assets) {
  const [c, p] = m3.d.match(/M[^M]+/g);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#290f1f">
  <meta name="robots" content="noindex,nofollow">
  <title>Creative Productions — Visual identity</title>
  <meta name="description" content="A new identity for Creative Productions, from the first frame to the last call of the day.">
  <meta property="og:title" content="Creative Productions — A first look">
  <meta property="og:description" content="A new identity, on screen and on set.">
  <meta property="og:type" content="website">
  <meta property="og:image" content="https://creativeproductions.netlify.app/branding/title.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="Creative Productions">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/branding/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="${fonts.text}" as="font" type="font/woff2" crossorigin>
  <style>
    @font-face{font-family:DM;src:url("${fonts.text}") format("woff2");font-weight:100 1000;font-display:swap}
    @font-face{font-family:Barlow;src:url("${fonts.display}") format("woff2");font-weight:700;font-display:swap}
  </style>
  <link rel="stylesheet" href="${assets.css}">
  <script type="module" src="${assets.js}"></script>
</head>
<body>
  ${originals(m3, lettering)}
  <header id="top" class="cover">
    <div class="cover-art">
      <nav aria-label="Brand presentation">
        <a href="#idea">The idea</a>
        <a href="#logo">The logo</a>
        <a href="#screen">On screen</a>
        <a href="#crew">On set</a>
      </nav>
      <h1>
        <span class="sr">Creative Productions — Visual identity</span>
        ${artwork("mark")}
        ${artwork("lettering")}
      </h1>
      <a class="explore" href="#idea">Explore the identity ${icon("down")}</a>
    </div>
    ${photo("shirt", true)}
  </header>
  <main>
    <section class="idea wrap" id="idea" aria-labelledby="idea-title">
      <div class="story">
        <h2 id="idea-title">It starts with<br>“What if?”</h2>
        <p>What if the puppy steals the remote? It’s a great line in a brief. Getting the puppy to hit its mark is where Creative Productions comes in.</p>
        <p>Follow the P down and you’ll catch a hint of a question mark. The two letters fit together with equal weight and an even gap. A good punchline takes planning.</p>
      </div>
      <button type="button" class="study" aria-pressed="false" aria-label="Separate the C and P">
        <svg class="letters" viewBox="-55 -8 444 306" fill="currentColor" aria-hidden="true">
          <path d="${c}"/><path d="${p}"/>
        </svg>
        <span class="study-action">${icon("spread")}${icon("join")}<span>Pull apart</span></span>
      </button>
    </section>

    <section class="palette" id="logo" aria-labelledby="logo-title">
      <div class="wrap lead">
        <h2 id="logo-title">Plum &amp; white.</h2>
        <p>Deep plum looks almost black in a dark screening room. On paper, you see the warmth in it. One ink carries the whole logo, right down to the open A.</p>
      </div>
      <div class="proofs">
        <figure class="plum">
          ${artwork("logo")}
          <figcaption><span>White on plum</span><span>#290F1F</span></figcaption>
        </figure>
        <figure class="white">
          ${artwork("logo")}
          <figcaption><span>Plum on white</span><span>#FFFFFF</span></figcaption>
        </figure>
      </div>
    </section>

    <section class="scale" aria-labelledby="scale-title">
      <div class="wrap size-layout">
        <div>
          <h2 id="scale-title">Small roles.</h2>
          <p>The full name belongs on a bid. The symbol fits smaller spaces, from a profile picture down to a 16-pixel browser tab.</p>
          <button type="button" class="reverse text-control" aria-pressed="false">${icon("reverse")}Reverse colors</button>
        </div>
        <div class="sizes">
          ${[16, 32, 64, 128].map(n => `<figure>${artwork("mark", `height="${n}"`)}<figcaption>${n} px</figcaption></figure>`).join("")}
        </div>
      </div>
    </section>

    <section class="screen" id="screen" aria-labelledby="screen-title">
      <div class="wrap">
        <div class="lead">
          <h2 id="screen-title">In the picture.</h2>
          <p>Give the full name the first frame of the reel. For a quick cut on social, the symbol can sit in the corner and leave the action to the talent.</p>
        </div>
        <div class="viewer" role="group" aria-label="Logo on shots from the sizzle reel" data-style="full">
          <button class="stage" type="button" data-frame-name="puppy" aria-label="Enlarge Puppy Bowl" aria-haspopup="dialog">
            <img class="still" src="/branding/puppy.webp" srcset="${shotSource("puppy")}" sizes="(max-width: 720px) 100vw, 90vw" alt="${frames[0][2]}" width="3840" height="2160" loading="lazy">
            <span class="credit">${artwork("logo")}${artwork("mark")}</span>
            <span class="zoom">${icon("expand")}</span>
          </button>
          <div class="controls">
            <div class="treatment" role="group" aria-label="Logo on the frame">
              <button type="button" data-style="full" aria-pressed="true">Full logo</button>
              <button type="button" data-style="symbol" aria-pressed="false">Symbol</button>
            </div>
            <div class="steps">
              <button type="button" data-step="-1" aria-label="Previous shot">${icon("prev")}</button>
              <span class="position" aria-live="polite" aria-atomic="true">1 / ${frames.length}</span>
              <button type="button" data-step="1" aria-label="Next shot">${icon("next")}</button>
            </div>
          </div>
          <div class="strip" role="group" aria-label="Select a shot">
            ${frames.map(([name, title, alt], i) => `<button type="button" data-frame="${name}" data-srcset="${shotSource(name)}" data-title="${title}" aria-label="${title}" aria-pressed="${i === 0}">
                <img src="/branding/${name}-thumb.webp" width="384" height="216" loading="lazy" alt="${alt}">
              </button>`).join("")}
          </div>
        </div>
      </div>
    </section>

    <section class="crew" id="crew" aria-labelledby="crew-title">
      <div class="wrap lead">
        <h2 id="crew-title">Who’s with production?</h2>
        <p>The back of a crew shirt answers that from across the set. Up close, a few stitches on a cap or a single color on a bottle do the trick.</p>
      </div>
      <div class="wardrobe">
        ${photo("cap")}
        ${photo("shirt")}
        ${photo("bottle")}
      </div>
    </section>
    <section class="stationery" aria-labelledby="paper-title">
      <div class="wrap paper-layout">
        ${photo("cards")}
        <div class="pen-story">
          <div class="paper-copy">
            <h2 id="paper-title">Keep the pen.</h2>
            <p>The card makes the introduction. The pen is the one that finds its way onto the next shoot.</p>
          </div>
          ${photo("pens")}
        </div>
      </div>
    </section>

    <section class="endcard" aria-labelledby="close-title">
      <h2 id="close-title">You bring the brief,<br>we’ll make the spot.</h2>
      ${artwork("logo")}
    </section>
  </main>
  <footer>
    <span>Creative Productions &nbsp; / &nbsp; Identity proposal</span>
    <a href="#top">Back to top ${icon("up")}</a>
  </footer>

  <dialog aria-label="Enlarged view">
    <div class="lightbox">
      <div class="dialog-head">
        <span class="caption" aria-live="polite"></span>
        <button type="button" class="switch" hidden>Show symbol</button>
        <button type="button" class="close" aria-label="Close enlarged view" autofocus>${icon("close")}</button>
      </div>
      <div class="object"></div>
      <div class="dialog-foot">
        <button type="button" data-step="-1" aria-label="Previous image">${icon("prev")}</button>
        <span class="index"></span>
        <button type="button" data-step="1" aria-label="Next image">${icon("next")}</button>
      </div>
    </div>
  </dialog>
</body>
</html>
`;
}

export async function buildBranding(out, catalog, fonts) {
  const dir = out + "/branding";
  mkdirSync(dir, { recursive: true });
  for (const file of readdirSync(dir)) {
    if (/^presentation-[A-Z0-9]{8}\.(css|js)$/.test(file)) unlinkSync(dir + "/" + file);
  }
  const m3 = catalog.groups.flatMap(group => group.items).find(item => item.id === "M3");
  const { metafile } = await build({
    entryPoints: ["src/branding/presentation.css", "src/branding/presentation.js"],
    outdir: dir, entryNames: "[name]-[hash]", bundle: true, minify: true,
    format: "esm", target: "es2020", metafile: true,
  });
  const assets = Object.fromEntries(Object.keys(metafile.outputs).map(name => [name.split(".").pop(), "/branding/" + basename(name)]));
  const files = [...Object.keys(goods), ...frames.flatMap(([name]) => [name, name + "-small", name + "-thumb"])];
  for (const name of files) copyFileSync("site/branding/" + name + ".webp", dir + "/" + name + ".webp");
  // Sharing the link shows only the familiar lettering. The mark debuts on the page.
  copyFileSync("site/branding/title.png", dir + "/title.png");

  const shape = `<path fill-rule="evenodd" d="${m3.d}"/>`;
  writeFileSync(dir + "/mark.svg", `<svg ${svg} viewBox="${boxes.mark}" fill="#290f1f">${shape}</svg>`);
  writeFileSync(dir + "/favicon.svg", `<svg ${svg} viewBox="22 0 290 290"><style>path{fill:#290f1f}@media(prefers-color-scheme:dark){path{fill:#fff}}</style>${shape}</svg>`);
  writeFileSync(dir + "/index.html", page(m3, catalog.lettering, fonts, assets));
}
