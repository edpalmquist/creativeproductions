import { strict as assert } from "node:assert";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { catalog as review } from "../src/identity/parallax/pitch.mjs";
import { selections } from "../src/identity/selection/selection.mjs";
import { catalog as priorReview } from "../src/identity/parallax/questions.mjs";
import { refinement } from "../src/identity/parallax/refinement.mjs";
import { interlock } from "../src/identity/parallax/interlock.mjs";

const out = "dist/site/";
const page = name => readFileSync(out + name + "index.html", "utf8");
const home = page("");
const about = page("about/");
const contact = page("contact/");

test("the three main pages, two unlinked reviews and selected media are deployed", () => {
  const files = readdirSync(out, { recursive: true });
  assert.deepEqual(files.filter(f => f.endsWith(".html")).sort(),
    ["about/index.html", "branding/index.html", "contact/index.html", "index.html", "logo/index.html"]);
  assert.ok(!files.some(f => /marks\/|case-|grid|review|\.mov$/i.test(f)));
  for (const html of [home, about, contact]) {
    assert.equal((html.match(/<h1>/g) || []).length, 1);
    assert.equal((html.match(/aria-current="page"/g) || []).length, 1);
    assert.match(html, /href="\/" aria-label="Creative Productions home"/);
    assert.match(html, /href="\/about\/".*?>About<\/a>/);
    assert.match(html, /href="\/contact\/".*?>Contact<\/a>/);
    assert.doesNotMatch(html, /\/(?:logo|branding)\b/);
    assert.doesNotMatch(html, /case studies|services|#work|#clients|#film|draft|line produc/i);
    for (const [, asset] of html.matchAll(/(?:href|src)="\/([^"]*)"/g)) {
      assert.ok(existsSync(out + asset.split("?")[0]), asset);
    }
  }
});

test("only Home, About and Contact load the supplied GTM container and initialize the queue once", () => {
  const loader = '<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-PN66937H"></script>';
  for (const html of [home, about, contact]) {
    const head = html.split("</head>")[0];
    assert.equal(head.indexOf("<script"), head.indexOf(loader));
    assert.equal(html.match(/googletagmanager\.com/g)?.length, 1);
    const scripts = [...head.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    assert.equal(scripts.length, 1);
    const queue = [{ event: "existing" }];
    const context = { dataLayer: queue, Date };
    context.window = context;
    runInNewContext(scripts[0][1], context);
    assert.equal(context.dataLayer, queue);
    assert.equal(queue.length, 2);
    assert.equal(queue[1][0], "js");
    assert.ok(queue[1][1] instanceof Date);
  }
  for (const html of [page("logo/"), page("branding/")]) {
    assert.doesNotMatch(html, /googletagmanager\.com|GTM-PN66937H|\bgtag\(/);
  }
});

test("the site header uses the exact approved option 02 artwork at its natural aspect ratio", () => {
  const approved = selections.find(item => item.code === "M3");
  const vector = readFileSync(out + "creative-productions.svg", "utf8");
  assert.equal(approved.id, "02");
  assert.ok(vector.includes(`viewBox="0 0 ${approved.width} ${approved.height}"`));
  assert.ok(vector.includes(`fill="#fff" fill-rule="evenodd" d="${approved.d}"`));
  assert.equal(readFileSync(out + "favicon.svg", "utf8"), readFileSync(out + "branding/favicon.svg", "utf8"));
  for (const html of [home, about, contact]) {
    assert.ok(html.includes(`<img class="brand" src="/creative-productions.svg" alt="Creative Productions" width="${approved.width}" height="${approved.height}"`));
    assert.doesNotMatch(html, /parallax\.svg/i);
    assert.match(html, /rel="icon" href="\/favicon\.svg\?v=interlock"/);
    assert.match(html, /rel="apple-touch-icon" href="\/apple-touch-icon\.png"/);
    assert.match(html, /property="og:image" content="https:\/\/creativeproductions\.netlify\.app\/creative-productions\.png"/);
  }
  for (const [file, width, height] of [["apple-touch-icon.png", 180, 180], ["creative-productions.png", 1200, 630]]) {
    const bytes = readFileSync(out + file);
    assert.deepEqual([bytes.readUInt32BE(16), bytes.readUInt32BE(20)], [width, height]);
  }
});

test("the branding presentation uses M3 and the existing lettering", () => {
  const pitch = page("branding/");
  const choice = review.groups.flatMap(group => group.items).find(item => item.id === "M3");
  assert.doesNotMatch(pitch, /href="\/logo\//);
  assert.match(pitch, /name="robots" content="noindex,nofollow"/);
  assert.match(pitch, /property="og:image" content="https:\/\/creativeproductions.netlify.app\/branding\/title.png"/);
  assert.ok(pitch.includes(choice.d));
  assert.ok(pitch.includes(review.lettering));
  for (const part of choice.d.match(/M[^M]+/g)) assert.ok(pitch.includes('d="' + part + '"'));
  for (const file of ["mark.svg", "favicon.svg"]) {
    assert.ok(readFileSync(out + "branding/" + file, "utf8").includes(choice.d));
  }
  assert.deepEqual([...pitch.matchAll(/<svg class="mark"[^>]+height="(\d+)"/g)].map(m => +m[1]), [16, 32, 64, 128]);
  for (const [, link] of pitch.matchAll(/(?:href=|src=|url\()"([/#][^"]+)"/g)) {
    if (link[0] === "#") assert.ok(pitch.includes('id="' + link.slice(1) + '"'), link);
    else assert.ok(existsSync(out + link.slice(1)), link);
  }
  assert.doesNotMatch(pitch, /Client Review|127\.0\.0\.1|\/Volumes\/|\/Users\/|\.mov\b|data:video|<form/);
});

test("the pitch opens with the same horizontal logo at every width and closes on the full logo", () => {
  const pitch = page("branding/");
  const cover = pitch.match(/<header[\s\S]*?<\/header>/)[0];
  assert.doesNotMatch(cover, /<nav|<img|data-photo|<button/);
  assert.match(cover, /class="logo"[\s\S]*?class="cover-title">Visual Identity<\/span>/);
  assert.match(cover, /href="#idea" aria-label="Scroll [^"]+">\s*<span class="scroll-cue" aria-hidden="true">/);
  assert.doesNotMatch(cover, /Explore the identity|i-down/);
  assert.deepEqual([...cover.matchAll(/<use href="#art-(\w+)"/g)].map(match => match[1]), ["logo"]);
  assert.match(pitch, /<g id="art-logo"><use href="#art-mark"[^>]*\/><use href="#art-lettering"\/><\/g>/);
  assert.deepEqual([...pitch.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(match => match[1]), ["#idea"]);
  assert.doesNotMatch(pitch, /<footer|<dialog|Enlarge |Pull apart|Back to top|Identity proposal|data-step|class="zoom"/i);
  assert.match(pitch, /<svg class="letters"[^>]*role="img"/);
  assert.match(pitch, /class="endcard"[\s\S]*?class="logo"[\s\S]*?<\/section>\s*<\/main>\s*<\/body>/);
  assert.equal(pitch.match(/data-photo="shirt"/g).length, 1);
  assert.match(pitch, /data-style="full" aria-pressed="true">Full logo/);
  assert.match(pitch, /data-style="symbol" aria-pressed="false">Symbol/);
});

test("the logo colors and six photographic applications are shown without introductory copy", () => {
  const pitch = page("branding/");
  const proofs = pitch.match(/<section class="proofs"[^>]*>([\s\S]*?)<\/section>/)[1];
  assert.doesNotMatch(proofs, /<h2|<p>/);
  assert.match(proofs, /White on plum[\s\S]*#290F1F[\s\S]*Plum on white[\s\S]*#FFFFFF/);
  assert.doesNotMatch(pitch, /Plum &amp; white\.|Who’s with production|Keep the pen\.|crew-title|paper-title|logo-title/);
  const gallery = pitch.match(/<section class="gallery"[^>]*>([\s\S]*?)<\/section>/)[1];
  assert.doesNotMatch(gallery, /<h2|<p>|figcaption|<button|<a\b/);
  assert.deepEqual([...gallery.matchAll(/data-photo="(\w+)"/g)].map(m => m[1]),
    ["shirt", "cards", "bottle", "pens", "cap", "office"]);
  const images = [...gallery.matchAll(/<img src="\/branding\/([\w-]+\.webp)" width="(\d+)" height="(\d+)" alt="[^"]+"/g)];
  assert.deepEqual(images.map(m => m[1]), ["shirt.webp", "cards.webp", "bottle.webp", "pens-wide.webp", "cap.webp", "office.webp"]);
  for (const [, file, width, height] of images) {
    const bytes = readFileSync(out + "branding/" + file);
    assert.equal(bytes.toString("ascii", 8, 16), "WEBPVP8 ", file);
    assert.equal(bytes.readUInt16LE(26), Number(width), file);
    assert.equal(bytes.readUInt16LE(28), Number(height), file);
  }
});

test("Small roles captions retain the correct size without animation and for assistive technology", () => {
  const samples = page("branding/").match(/<div class="sizes">([\s\S]*?)<\/div>/)[1];
  const figures = [...samples.matchAll(/<figure>([\s\S]*?)<\/figure>/g)];
  assert.equal(figures.length, 4);
  for (const [, figure] of figures) {
    const height = figure.match(/height="(\d+)"/)[1];
    assert.ok(figure.includes(`<span class="sr">${height} pixels</span>`));
    assert.ok(figure.includes(`<span aria-hidden="true"><span data-count="${height}">${height}</span> px</span>`));
  }
});

test("the reel goes from Small roles to three responsive 4K shots with dot navigation", () => {
  const pitch = page("branding/");
  const slider = pitch.match(/<section class="screen"[^>]*>([\s\S]*?)<\/section>/)[1];
  const sections = [...pitch.matchAll(/<section class="(\w+)/g)].map(m => m[1]);
  assert.deepEqual(sections, ["idea", "proofs", "scale", "screen", "gallery", "endcard"]);
  assert.doesNotMatch(slider, /<h2|<p>|-thumb|class="strip"/);
  assert.match(slider, /class="dots" role="tablist"[\s\S]*class="treatment"/);
  assert.match(slider, /class="playback" type="button" aria-label="Pause slideshow"/);
  assert.equal(slider.match(/role="tab"[^>]*><\/button>/g).length, 3);
  assert.equal(slider.match(/aria-selected="true"/g).length, 1);
  const frames = [...pitch.matchAll(/data-frame="(\w+)"/g)].map(m => m[1]);
  assert.deepEqual(frames, ["puppy", "landing", "moat"]);
  assert.equal(pitch.match(/class="credit"/g).length, 1);
  assert.ok(!readdirSync(out + "branding").some(name => /^(game|leap|pool)[.-]|-thumb\.webp$/.test(name)));
  for (const frame of frames) {
    assert.ok(pitch.includes('aria-controls="shot-' + frame + '"'));
    assert.ok(pitch.includes('id="shot-' + frame + '" role="tabpanel" aria-labelledby="tab-' + frame + '"'));
    assert.ok(pitch.includes(`srcset="/branding/${frame}-small.webp 1280w, /branding/${frame}.webp 3840w"`));
    for (const [suffix, width] of [["", 3840], ["-small", 1280]]) {
      const file = out + "branding/" + frame + suffix + ".webp";
      const bytes = readFileSync(file);
      // The lossy WebP VP8 frame places its two little-endian sizes at bytes 26–29.
      assert.equal(bytes.toString("ascii", 8, 16), "WEBPVP8 ", file);
      assert.equal(bytes.readUInt16LE(26), width, file);
      assert.equal(bytes.readUInt16LE(28), width * 9 / 16, file);
    }
  }
});

test("the unlinked logo page opens on the nine numbered designs in presentation order", () => {
  const logo = page("logo/");
  assert.match(logo, /name="robots" content="noindex,nofollow"/);
  assert.deepEqual(readdirSync(out + "logo").sort(), ["directions.png", "index.html"]);
  assert.match(logo, /<h1>Logo directions<\/h1>/);
  assert.doesNotMatch(logo, /Client Review|127\.0\.0\.1|\/Volumes\/|\/Users\/|\.mov\b|data:video|<form|shortlist|data-star|data-view|href="\/branding\//i);
  const grid = logo.split("</main>")[0].split('<section class="grid"')[1];
  const ids = ["01","02","03","04","05","06","07","08","09"];
  assert.deepEqual(selections.map(item => item.code), ["P1","M3","P2","F2","F6","T4","F3","F5","F4"]);
  for (const pattern of [/data-open="(\d+)"/g, /class="ref">(\d+)<\/span>/g, /href="#art-(\d+)"/g]) {
    assert.deepEqual([...grid.matchAll(pattern)].map(m => m[1]), ids);
  }
  const outlines = [...logo.matchAll(/<path id="art-(\d+)" d="([^"]+)"/g)];
  assert.deepEqual(outlines.map(m => [m[1],m[2]]), selections.map(s => [s.id,s.d]));
  assert.equal(new Set(outlines.map(m => m[2])).size, 9);
  assert.match(logo, /id="reverse" aria-label="Reverse colors"/);
  assert.equal((logo.match(/aria-haspopup="dialog"/g) ?? []).length, 9);
  assert.match(logo, /property="og:image" content="https:\/\/creativeproductions.netlify.app\/logo\/directions.png"/);
  const card = readFileSync(out + "logo/directions.png");
  assert.deepEqual([card.readUInt32BE(16),card.readUInt32BE(20)], [1200,630]);
  assert.doesNotMatch(logo, /data-split|data-frame|<figure|detail-note|class="sample-header"|class="explanation"|class="exhibit"/);
  for (const [, asset] of logo.matchAll(/(?:href=|src=|url\()"\/([^"]+)"/g)) {
    assert.ok(existsSync(out + asset), asset);
  }
});

test("logo tiles preview the homepage header and reel with a gallery return button", () => {
  const logo = page("logo/");
  const preview = logo.match(/<dialog class="logo-preview" data-page="home"[\s\S]*?<\/dialog>/)[0];
  const fromHome = pattern => assert.ok(preview.includes(home.match(pattern)[0]));
  fromHome(/<nav [\s\S]*?<\/nav>/);
  fromHome(/<div class="film"[\s\S]*?<\/div>/);
  fromHome(/<h1>[\s\S]*?<\/h1>/);
  for (const link of home.match(/<link rel="stylesheet"[^>]+>/g)) assert.ok(logo.includes(link));
  assert.match(preview, /<svg class="brand"[^>]*><use><\/use><\/svg>/);
  assert.match(preview, /<dialog [^>]*\bautofocus\b/);
  assert.doesNotMatch(preview, /<button [^>]*\bautofocus\b/);
  assert.match(preview, /<button [^>]*class="button"[^>]*>Back to logo gallery<\/button>/);
  assert.doesNotMatch(preview, /Request a bid|<footer|<video [^>]*(src=|controls)|<source |<iframe/);
  assert.equal((logo.match(/<video\b/g) ?? []).length, 1);
  assert.match(logo, /\/hero-portrait\.mp4/);
  assert.match(logo, /\/hero\.mp4/);
  assert.doesNotMatch(logo, /\/branding\/.*?\.webp/);
});

test("the original pitch studies reproduce all six delivered vectors", () => {
  const studies = review.groups.flatMap(group => group.items);
  const t2 = interlock({span:190, gap:19, reach:45, leg:38, tip:11, round:40, bend:18, dot:false});
  assert.equal(studies[0].d, t2.d);
  assert.equal(studies[0].trim, t2.trim);
  assert.deepEqual(review.seed, studies[0].settings);
  assert.equal(new Set(studies.map(i => i.d)).size, 6);
  for (const item of studies) {
    assert.equal(refinement(item.settings).d, item.d);
    assert.equal(item.d.match(/M/g).length, 2);
    assert.equal(item.settings[6], item.id === "M1" ? 0 : 1);
  }
});

test("the earlier phone reference and six pairs of dotted and dotless outlines are reproducible", () => {
  const review = priorReview;
  assert.deepEqual(review.seed, [190, 18, 55, 50, 38, 8]);
  const drawings = [...review.groups.flatMap(group => group.items), review.originals[1], ...review.alternates];
  const byId = new Map(drawings.map(item => [item.id, item]));
  assert.equal(byId.size, 12);
  assert.equal(new Set(drawings.map(item => item.d)).size, 12);
  const phone = {span:190, gap:18, reach:55, footHeight:50, leg:38, tip:8, round:34, bend:15};
  assert.equal(byId.get("K0").d, interlock(phone).d);
  assert.equal(byId.get("K1").d, interlock({...phone, dot:false}).d);
  for (const item of drawings) {
    assert.equal(byId.get(item.alternate).alternate, item.id);
    assert.notEqual(byId.get(item.alternate).dot, item.dot);
    assert.equal(item.d.match(/M/g).length, item.dot ? 3 : 2);
    assert.doesNotMatch(item.d, /NaN|Infinity|undefined/);
  }
});

test("the reel loads just one video source at runtime and the bid links share a destination", () => {
  const video = home.match(/<video[^>]*>/)[0];
  assert.match(video, /muted/);
  assert.match(video, /loop/);
  assert.match(video, /playsInline/);
  assert.doesNotMatch(video, /controls|src=/);
  assert.match(home, /You bring the brief, <span>we’ll make the spot\.<\/span>/);
  for (const html of [about, home]) assert.match(html, /href="\/contact\/">Request a bid<\/a>/);
  for (const html of [about, contact]) assert.doesNotMatch(html, /<video|opening\.webp/);
  assert.ok(statSync(out + "hero-portrait.mp4").size < statSync(out + "hero.mp4").size);
});

test("About loops uncropped stills with native proportions and no caption overlays", () => {
  assert.match(about, /Behind the scenes/);
  const strips = [...about.matchAll(/<div class="strip" aria-hidden="(true|false)">(.*?)<\/div>/g)];
  assert.deepEqual(strips.map(s => s[1]), ["false", "true"]);
  const sources = strip => [...strip[2].matchAll(/<img src="([^"]+)"/g)].map(match => match[1]);
  const frames = sources(strips[0]);
  assert.equal(new Set(frames).size, frames.length);
  assert.ok(frames.length <= 15);
  assert.doesNotMatch(about, /<figcaption|bts-(props|mascot|reset|reverse-stage)|reel-reaction|object-position/);
  assert.deepEqual(frames, sources(strips[1]));
  const ratios = [...strips[0][2].matchAll(/width="(\d+)" height="(\d+)"/g)].map(([, w, h]) => w / h);
  assert.equal(ratios.length, frames.length);
  assert.ok(ratios.some(r => r < 1) && ratios.some(r => r > 1));
  assert.deepEqual(frames.map(path => path.split("/").pop()), [
    "enhanced-fireworks.webp", "bts-last-looks.webp", "enhanced-moat.webp", "bts-rigging.webp",
    "company.webp", "bts-pool.webp", "reel-landing.webp", "good-boy-set.webp",
  ]);
  assert.match(strips[0][2], /Reel still\./);
  assert.match(strips[0][2], /Set illustration\./);
  assert.equal((strips[0][2].match(/AI-enhanced commercial still\./g) || []).length, 2);
  assert.deepEqual(readdirSync(out + "images").sort(),
    ["opening.webp", ...frames.map(path => path.slice("/images/".length))].sort());
  assert.equal(Number(about.match(/--strip-ratio:([\d.]+)/)[1]), ratios.reduce((sum, r) => sum + r, 0));
  assert.doesNotMatch(strips[0][2], /alt=""/);
  assert.doesNotMatch(strips[1][2], /alt="[^"]/);
});

test("Contact displays and links to the address on the production domain", () => {
  const address = "info@creativeproductionsinc.com";
  assert.ok(contact.includes(`href="mailto:${address}">${address}</a>`));
  assert.doesNotMatch(home + about + contact, /info@creativeproductions\.com/i);
});

test("Netlify can detect the real form in the initial HTML", () => {
  assert.match(contact, /<form name="contact"[^>]*data-netlify="true"[^>]*method="POST"/);
  for (const name of ["name", "email", "message"]) {
    assert.match(contact, new RegExp('<(?:input|textarea) required=""[^>]*name="' + name + '"'));
  }
  assert.match(contact, /data-netlify-honeypot="bot-field"/);
  assert.match(contact, /name="bot-field"/);
  assert.equal(contact.match(/required=""/g).length, 3);
  assert.match(contact, /type="submit">Send us a message/);
  assert.doesNotMatch(home + about, /<form/);
  const script = readFileSync(out + contact.match(/<script[^>]+src="\/([^"]+)"/)[1], "utf8");
  assert.doesNotMatch(script, /draft|mailto:|#work/i);
});
