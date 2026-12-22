// Rebuild both standalone pages using the web media already in site/.
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
import { films, stories, credits } from "../src/client/selection.js";

const preview = "site";
const read = path => readFileSync(path, "utf8");

async function page() {
  const { outputFiles } = await build({
    entryPoints: ["src/main.jsx", "src/client/selection.css"], bundle: true, write: false, minify: true,
    format: "iife", jsx: "automatic", target: "es2020", outdir: preview,
    loader: { ".woff2": "dataurl", ".webp": "dataurl" },
    define: { __CLIENT_REVIEW__: JSON.stringify({ films, stories, credits }), "process.env.NODE_ENV": '"production"' }
  });
  const text = suffix => outputFiles.find(file => file.path.endsWith(suffix)).text;
  const css = [read("public/scroll/cues.css"), text("/main.css"), text("/selection.css")].join("\n");
  return read("index.html")
    .replace('<link rel="stylesheet" href="/scroll/cues.css" />', () => "<style>" + css + "</style>")
    .replace('href="/favicon.svg"', 'href="./favicon.svg"')
    .replace('href="/stills/coast.webp"', 'href="./images/opening.webp"')
    .replace('<script type="module" src="/src/main.jsx"></script>', () =>
      "<script>" + text(".js").replaceAll("</script", "<\\/script") + "</script>");
}
const html = await page();
writeFileSync("site/index.html", html);
writeFileSync("site/With grid.html", html.replace('<html lang="en"', '<html data-work="on" lang="en"'));
