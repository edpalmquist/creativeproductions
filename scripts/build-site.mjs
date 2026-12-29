// Pre-render the three main pages and the unlinked identity reviews.
import { build } from "esbuild";
import { copyFileSync, mkdirSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { renderLogoReview } from "../src/identity/selection/render.mjs";
import { interlock, svg } from "../src/identity/selection/art.mjs";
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
const { Site, LogoPreview, gallery } = await import("../dist/render-site.mjs");
const { metafile } = await build({
  ...shared, entryPoints: ["src/site/main.js", "src/site/site.css"], outdir: out,
  minify: true, target: "es2020", format: "esm", metafile: true,
  loader: { ".woff2": "file" }, entryNames: "[name]-[hash]", assetNames: "[name]-[hash]",
});
const url = extension => "/" + basename(Object.keys(metafile.outputs).find(path => path.endsWith(extension)));

// Render the approved M3 geometry directly, independent of the gallery order.
writeFileSync(out + "/creative-productions.svg", svg(interlock, "#fff"));
for (const path of ["hero.mp4", "hero-portrait.mp4", "parallax.svg", "favicon.svg", "images/opening.webp",
  "apple-touch-icon.png", "creative-productions.png",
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
    <!-- Google Tag Manager -->
    <script async src="https://www.googletagmanager.com/gtm.js?id=GTM-PN66937H"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
    </script>
    <!-- End Google Tag Manager -->
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#290f1f">
    <meta name="robots" content="noindex, nofollow">
    <title>${title}</title>
    <meta name="description" content="${description}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:type" content="website">
    <meta property="og:image" content="https://creativeproductions.netlify.app/creative-productions.png">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="Creative Productions">
    <meta name="twitter:card" content="summary_large_image">
    <link rel="icon" href="/favicon.svg?v=interlock" type="image/svg+xml">
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">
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

// The comparison opens the real homepage hero with a different logo and CTA.
// Inline the controller so the grid needs no additional script request.
const controller = await build({
  ...shared, entryPoints: ["src/identity/selection/review.js"], write: false,
  minify: true, target: "es2020", format: "esm",
});
const fontUrl = prefix => "/" + basename(Object.keys(metafile.outputs).find(path => basename(path).startsWith(prefix)));
const text = fontUrl("dm-sans-latin-wght-");
mkdirSync(out + "/logo", { recursive: true });
copyFileSync("site/logo/directions.png", out + "/logo/directions.png");
writeFileSync(out + "/logo/index.html", renderLogoReview({
  text, stylesheet: url(".css"), preview: renderToStaticMarkup(createElement(LogoPreview)),
  script: controller.outputFiles[0].text,
}));
await buildBranding(out, catalog, { text, display: fontUrl("barlow-condensed-latin-700-") });
console.log("Built Home, About, Contact, the logo review and the brand presentation in " + out);
