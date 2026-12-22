// Local art direction only. The pairings below are fictional, even for real brands.
// Mark widths are optical percentages of a tile. See Selection.jsx for the display order.
export const spots = [
  ["One More Lap", "FOX Sports", "fox-sports.png", 16, "stride", "A sprinter in red races under stadium lights."],
  ["Afterglow", "Onde", "onde.svg", 22, "beauty", "Light ripples across a glass perfume bottle in a pool of lavender water."],
  ["The Descent", "Subaru", "subaru.svg", 28, "bike", "A mountain biker in orange kicks up gravel on a steep alpine trail."],
  ["Two Spoons", "Wendy’s", "wendys.svg", 21, "diner", "Two diners contemplate one tiny strawberry sundae."],

  ["Test Flight", "Mercury Insurance", "mercury.png", 27, "pilot", "A boy grins from the cockpit of his cardboard airplane."],
  ["Under the Lights", "NFL", "nfl.svg", 13, "huddle", "Stadium lights catch the rain on a football player’s helmet."],
  ["Out Loud", "NBC", "nbc.png", 18, "guitar", "A silver-haired guitarist sings into a vintage microphone."],
  ["First Pour", "Daybreak", "daybreak.svg", 26, "coffee", "A stream of espresso curls into the golden crema in a ceramic cup."],

  ["Low Orbit", "Warner Bros. Discovery", "wbd.png", 30, "orbit", "Earth’s horizon reflects in an astronaut’s visor."],
  ["Sunday Pancakes", "HGTV", "hgtv.png", 17, "kitchen", "A father and child laugh in a cloud of flour."],
  ["In Full Bloom", "Carmine", "carmine.svg", 29, "scarlet", "A model in a scarlet coat stands among giant poppies."],
  ["Above the Trees", "DISH", "dish.png", 20, "above", "A hiker looks up at a humpback whale soaring above a forest."],
].map(([title, brand, mark, width, still, alt], position) =>
  ({ title, brand, mark, width, still, alt, position }));

export const services = [
  {
    name: "Bids & budgets",
    body: "We break down your script and price out options, like building a set versus shooting on location.",
  },
  {
    name: "Pre-production",
    body: "We scout locations, cast the spot and book the crew around your shoot dates.",
  },
  {
    name: "On set",
    body: "Your producer keeps the day on schedule and clears any extra costs with you first.",
  },
  {
    name: "Production support",
    body: "We can take care of permits, payroll and wrap for your team.",
  },
];
