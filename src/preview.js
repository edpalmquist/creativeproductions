// The review pages link to real homepage combinations. Ordinary visits use the
// first option in each list. Only known local assets can be selected.
// Only the dedicated private build injects the client's selection and media.
export const review = typeof __CLIENT_REVIEW__ === "undefined" ? null : __CLIENT_REVIEW__;
const query = new URLSearchParams(location.search);
if (review) {
  for (const key of [...query.keys()]) if (key !== "work") query.delete(key);
}
export const isEdit = query.get("view") === "edit" || document.documentElement.dataset.home === "edit";
export const isProduction = !isEdit && (query.get("view") === "production" || document.documentElement.dataset.home === "production");
// Review potential client decisions without adding any controls to the page.
// The client review opens on the logo layout. Preserve links to earlier film previews.
const gridLink = location.hash === "#work" || location.hash.startsWith("#film/");
const defaultWork = review && !gridLink ? document.documentElement.dataset.work ?? "off" : "on";
export const showWork = isEdit || (query.get("work") ?? defaultWork) !== "off";
export const boldNav = !isEdit && query.get("nav") === "bold";
function choice(key, options) {
  const value = query.get(key);
  return options.includes(value) ? value : options[0];
}
export const logo = choice("logo", ["parallax", "splice", "prism", "iris", "open", "exposure", "marquee", "scope", "beam"]);
export const reel = choice("reel", ["wide", "portrait"]);
export const showSamples = query.get("testimonials") === "on";
export const cue = choice("cue", ["mouse", "line", "cascade", "wheel", "orbit", "trail", "fold"]);
export const touchPreview = query.get("input") === "touch";
const tone = choice("tone", ["plum", "violet", "wine"]);
document.documentElement.dataset.type = choice("type", ["narrow", "condensed"]);
document.documentElement.dataset.tone = tone;
document.querySelector('meta[name="theme-color"]').content =
  { plum: "#290f1f", violet: "#24142f", wine: "#27121b" }[tone];
