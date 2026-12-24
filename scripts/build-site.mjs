// Pre-render the three main pages and the unlinked identity reviews.
import { build } from "esbuild";
import { copyFileSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { renderBoard } from "../src/identity/parallax/render.mjs";
import { catalog } from "../src/identity/parallax/pitch.mjs";
import { buildBranding } from "../src/branding/render.mjs";

const out = "dist/site";
mkdirSync(out + "/images", { recursive: true });
mkdirSync(out + "/licenses", { recursive: true });
// Do not keep obsolete bundled scripts or styles after a local rebuild.
for (const file of readdirSync(out)) {
  if (/^(main|site)-[A-Z0-9]{8}\.(js|css)$/.test(file)) unlinkSync(out + "/" + file);
}

const shared = { bundle: true, jsx: "automatic", define: { "process.env.NODE_ENV": '"production"' } };
await build({
  ...shared, entryPoints: ["src/site/Site.jsx"], platform: "node", packages: "external",
  format: "esm", outfile: "dist/render-site.mjs",
});
const { Site, gallery } = await import("../dist/render-site.mjs");
const { metafile } = await build({
  ...shared, entryPoints: ["src/site/main.js", "src/site/site.css"], outdir: out,
  minify: true, target: "es2020", format: "esm", metafile: true,
  loader: { ".woff2": "file" }, entryNames: "[name]-[hash]", assetNames: "[name]-[hash]",
});
const url = extension => "/" + basename(Object.keys(metafile.outputs).find(path => path.endsWith(extension)));

for (const path of ["hero.mp4", "hero-portrait.mp4", "parallax.svg", "favicon.svg", "images/opening.webp",
  "licenses/Barlow-Condensed.txt", "licenses/DM-Sans.txt", "licenses/React.txt"]) {
  copyFileSync("site/" + path, out + "/" + path);
}
const stills = gallery.map(([name]) => name + ".webp");
for (const file of readdirSync(out + "/images")) {
  if (file.endsWith(".webp") && file !== "opening.webp" && !stills.includes(file)) {
    unlinkSync(out + "/images/" + file);
  }
}
for (const file of stills) copyFileSync(`public/stills/${file}`, `${out}/images/${file}`);

const pages = {
  home: ["Creative Productions — Commercial Film Production", "Commercials and promos for brands, agencies and networks. Watch the Creative Productions reel and request a bid."],
  about: ["About — Creative Productions", "Get to know Creative Productions, a commercial production company working with brands, agencies and networks."],
  contact: ["Contact — Creative Productions", "Request a bid for your next commercial or promo. Send Creative Productions your brief, timeline and budget."],
};

const year = String(new Date().getFullYear());
for (const [page, [title, description]] of Object.entries(pages)) {
  const dir = page === "home" ? out : out + "/" + page;
  mkdirSync(dir, { recursive: true });
  const markup = renderToStaticMarkup(createElement(Site, { page, year }));
  writeFileSync(dir + "/index.html", `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#290f1f">
    <meta name="robots" content="noindex, nofollow">
    <title>${title}</title>
    <meta name="description" content="${description}">
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    <link rel="preconnect" href="https://use.typekit.net" crossorigin>
    <link rel="stylesheet" href="https://use.typekit.net/ism4trt.css">
    <link rel="stylesheet" href="${url(".css")}">
    <script type="module" src="${url(".js")}"></script>
  </head>
  <body>
    <div id="root" data-page="${page}">${markup}</div>
  </body>
</html>\n`);
}

// The board controls its own reel preview. Keep the original page styling,
// but let the board start the video only when someone opens the preview.
const reelFrame = readFileSync(out + "/index.html", "utf8")
  .replace(/<script [^>]*><\/script>/, "")
  .replace(/<link [^>]*href="https:\/\/use\.typekit\.net[^"]*"[^>]*>/g, "")
  .replace("</head>", "<style>html,body{overflow:hidden}</style></head>");
const font = Object.keys(metafile.outputs).find(path => basename(path).startsWith("dm-sans-latin-wght-"));
mkdirSync(out + "/logo", { recursive: true });
writeFileSync(out + "/logo/index.html", renderBoard(catalog, reelFrame, "/" + basename(font)));
const display = Object.keys(metafile.outputs).find(path => basename(path).startsWith("barlow-condensed-latin-700-"));
await buildBranding(out, catalog, { text: "/" + basename(font), display: "/" + basename(display) });
console.log("Built Home, About, Contact, the logo review and the brand presentation in " + out);
