import { build } from "esbuild";
import { copyFileSync, mkdirSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { basename } from "node:path";

// Use a short, explicit list so the original spots and private boards stay local.
const frames = [
  ["puppy", "Puppy Bowl", "A puppy races down a hallway with the remote in its mouth."],
  ["landing", "Brother vs. Brother", "A man in a suit lands in a cloud of dust, his blue tie flying."],
  ["moat", "Moat", "An alligator emerges from the water onto a sunny front lawn."],
];

const goods = {
  shirt: "A crew member adjusting a light stand in a plum shirt with the full white Creative Productions logo across the back.",
  cap: "A cream cap embroidered with the plum symbol on a black equipment case.",
  bottle: "A white water bottle with the plum symbol and a matching cap on set.",
  cards: "Two stacks of textured business cards, the white symbol on plum and the name printed in plum on white.",
  pens: "White and plum pens with contrasting symbols beside the clips.",
};

const icons = {
  down: "M12 3v18m-8-8 8 8 8-8",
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

function photo(name) {
  const size = name === "pens" ? 'width="1536" height="1024"' : 'width="1122" height="1402"';
  return `<figure class="photo ${name}" data-photo="${name}">
          <img src="/branding/${name}.webp" ${size} alt="${goods[name]}" loading="lazy" decoding="async">
        </figure>`;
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
  <header class="cover">
    <h1>
      <span class="sr">Creative Productions — Visual identity</span>
      ${artwork("logo")}
      ${artwork("mark")}
      ${artwork("lettering")}
    </h1>
    <a class="explore" href="#idea">Explore the identity ${icon("down")}</a>
  </header>
  <main>
    <section class="idea wrap" id="idea" aria-labelledby="idea-title">
      <div class="story">
        <h2 id="idea-title">It starts with<br>“What if?”</h2>
        <p>What if the puppy steals the remote? It’s a great line in a brief. Getting the puppy to hit its mark is where Creative Productions comes in.</p>
        <p>Follow the P down and you’ll catch a hint of a question mark. The two letters fit together with equal weight and an even gap. A good punchline takes planning.</p>
      </div>
      <svg class="letters" viewBox="-55 -8 444 306" fill="currentColor" role="img" aria-label="The C and P interlock to form the Creative Productions symbol">
        <path d="${c}"/><path d="${p}"/>
      </svg>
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
          ${[16, 32, 64, 128].map(n => `<figure>
            ${artwork("mark", `height="${n}"`)}
            <figcaption>
              <span class="sr">${n} pixels</span>
              <span aria-hidden="true"><span data-count="${n}">${n}</span> px</span>
            </figcaption>
          </figure>`).join("")}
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
          <div class="stage">
            ${frames.map(([name, , alt], i) => `<div class="shot" id="shot-${name}" role="tabpanel" aria-labelledby="tab-${name}" aria-hidden="${i !== 0}">
              <img class="still" src="/branding/${name}.webp" srcset="${shotSource(name)}" sizes="(max-width: 760px) 100vw, (min-width: 1637px) 1080px, 66vw" alt="${alt}" width="3840" height="2160" loading="lazy">
            </div>`).join("")}
            <span class="credit">${artwork("logo")}${artwork("mark")}</span>
          </div>
          <div class="treatment" role="group" aria-label="Logo on the frame">
            <button type="button" data-style="full" aria-pressed="true">Full logo</button>
            <button type="button" data-style="symbol" aria-pressed="false">Symbol</button>
          </div>
          <div class="strip" role="tablist" aria-label="Select a shot">
            ${frames.map(([name, title], i) => `<button type="button" role="tab" id="tab-${name}" data-frame="${name}" aria-controls="shot-${name}" aria-label="${title}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">
              <img src="/branding/${name}-thumb.webp" srcset="/branding/${name}-thumb.webp 384w, /branding/${name}-small.webp 1280w" sizes="(max-width: 760px) min(29vw, 159px), (min-width: 1637px) 345px, 22vw" width="384" height="216" loading="lazy" alt="">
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
</body>
</html>
`;
}

export async function buildBranding(out, catalog, fonts) {
  const dir = out + "/branding";
  mkdirSync(dir, { recursive: true });
  const files = [...Object.keys(goods), ...frames.flatMap(([name]) => [name, name + "-small", name + "-thumb"])];
  for (const file of readdirSync(dir)) {
    if (file.endsWith(".webp") && !files.includes(basename(file, ".webp"))) unlinkSync(dir + "/" + file);
    if (/^presentation-[A-Z0-9]{8}\.(css|js)$/.test(file)) unlinkSync(dir + "/" + file);
  }
  const m3 = catalog.groups.flatMap(group => group.items).find(item => item.id === "M3");
  const { metafile } = await build({
    entryPoints: ["src/branding/presentation.css", "src/branding/presentation.js"],
    outdir: dir, entryNames: "[name]-[hash]", bundle: true, minify: true,
    format: "esm", target: "es2020", metafile: true,
  });
  const assets = Object.fromEntries(Object.keys(metafile.outputs).map(name => [name.split(".").pop(), "/branding/" + basename(name)]));
  for (const name of files) copyFileSync("site/branding/" + name + ".webp", dir + "/" + name + ".webp");
  // Sharing the link shows only the familiar lettering. The mark debuts on the page.
  copyFileSync("site/branding/title.png", dir + "/title.png");

  const shape = `<path fill-rule="evenodd" d="${m3.d}"/>`;
  writeFileSync(dir + "/mark.svg", `<svg ${svg} viewBox="${boxes.mark}" fill="#290f1f">${shape}</svg>`);
  writeFileSync(dir + "/favicon.svg", `<svg ${svg} viewBox="22 0 290 290"><style>path{fill:#290f1f}@media(prefers-color-scheme:dark){path{fill:#fff}}</style>${shape}</svg>`);
  writeFileSync(dir + "/index.html", page(m3, catalog.lettering, fonts, assets));
}
