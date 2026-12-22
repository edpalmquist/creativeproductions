import { spots } from "./content";

// Sample scopes for the private review. Confirm role, collaborators and usage
// for every real film before replacing the sample image with the spot.
const notes = {
  stride: ["Sports promo", "Night shoot", "We reserved the track after the last practice and lit one bend so the runner could repeat the same stretch at full speed."],
  beauty: ["Fragrance", "Tabletop production", "We tested the light through a shallow tray of water before the bottle arrived. That gave the crew a way to move the reflections without disturbing the glass."],
  bike: ["Outdoor", "Location production", "Our scout mapped a downhill run with a separate route back to the top. The rider could reset while the crew moved to the next bend."],
  diner: ["Comedy", "Casting & locations", "We paired the actors at callbacks and filmed their silent reactions. The booth at the diner had to fit both performers and leave room for the camera across the table."],
  pilot: ["Family", "Art department", "The crew built the cockpit in two pieces. A removable side let the camera get close enough to see the pilot’s grin."],
  huddle: ["Sports promo", "Practical effects", "We set up a rain rig over one section of the field. The crew could repeat the downpour for each close-up and keep the rest of the team dry."],
  guitar: ["Entertainment", "Live performance", "We scheduled the close-ups during sound check so the camera could get right up to the microphone before the audience came in."],
  coffee: ["Food & drink", "Tabletop production", "We worked with a barista to time each pour. A second cup was ready between takes so the crew could reset while the crema was still fresh."],
  orbit: ["Entertainment", "Studio production", "We tested the visor with the effects team. A strip of moving light gave the actor an eyeline and the helmet a reflection to match the orbit shot."],
  kitchen: ["Lifestyle", "Casting & styling", "A food stylist prepped identical bowls of batter for each take. The actors could play with the flour and still cut back to the same breakfast."],
  scarlet: ["Fashion", "Set construction", "We built the poppies on movable stems so the director could change the scale of the garden between the wide shot and the portrait."],
  above: ["Entertainment", "Visual effects", "The location crew photographed the sky and the forest separately. That gave the effects team a clean background for the whale and its shadow."],
};

export const films = spots.map(spot => {
  const [category, role, detail] = notes[spot.still] ?? [];
  return { ...spot, category, role, detail, hash: "#film/" + spot.title.toLowerCase().replaceAll(" ", "-") };
});
export const featured = ["stride", "beauty", "diner", "above", "huddle", "scarlet"]
  .map(key => films.find(spot => spot.still === key));

// Reading order stays the same on both screens and in the lightbox.
// Two landscapes and two portrait crops break up the smaller 16:9 frames.
const order = [
  ["stride", "wide"], ["beauty"], ["bike"], ["guitar", "portrait"], ["coffee"], ["diner"],
  ["pilot"], ["huddle", "portrait"], ["above"], ["scarlet", "wide"], ["orbit"], ["kitchen"],
];
export const mosaic = order.map(([key, shape]) => ({ ...films.find(spot => spot.still === key), shape }));

export function Thumbnail({ film, small, curated }) {
  // Portrait slots show a center crop of a landscape source, so they need
  // the same pixel density as the wide frames.
  const primary = curated ? film === featured[0] || film === featured.at(-1) : !!film.shape;
  const desktop = curated ? (primary ? 67 : 34) : (primary ? 40 : 20);
  const sizes = small ? "96px" : "(max-width: 760px) " + (primary ? 110 : 54) + "vw, " + desktop + "vw";
  const paths = [480, 800, 1200].map(w => "/stills/cards/" + film.still + "-" + w + ".webp " + w + "w");
  return <img className="edit-image" width="800" height="450" loading="lazy" alt={small ? "" : film.alt}
    srcSet={paths.join(", ")} sizes={sizes} src={"/stills/cards/" + film.still + "-800.webp"} />;
}
