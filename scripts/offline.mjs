// Make the homepage usable without a web server. Large media stay in dist/client.
import { readFileSync, writeFileSync } from "node:fs";

const read = file => readFileSync("dist/client" + file, "utf8");
const data = file => "data:font/woff2;base64," + readFileSync("dist/client" + file).toString("base64");
const html = read("/index.html");
const script = read(html.match(/<script[^>]+src="([^"]+)"/)[1]);
const js = script.replace(/"\/(stills\/|clients\/|identity\/|reel-)/g, '"./dist/client/$1');
const page = html.replace(/<script .*?<\/script>/, "")
  .replace(/<link rel="stylesheet"[^>]+href="(\/[^"]+)"[^>]*>/g, (_, stylesheet) => {
    const style = read(stylesheet).replace(/url\((\/assets\/[^)]+\.woff2)\)/g, (_, path) => "url(" + data(path) + ")");
    return "<style>" + style + "</style>";
  })
  .replaceAll('href="/', 'href="./dist/client/')
  .replace("</body>", () => "<script>" + js + "</script></body>");
writeFileSync("Creative Productions.html", page);
writeFileSync("Creative Productions - Option B.html", page.replace('<html lang="en"', '<html data-home="edit" lang="en"'));
writeFileSync("Creative Productions - Production.html", page.replace('<html lang="en"', '<html data-home="production" lang="en"'));
