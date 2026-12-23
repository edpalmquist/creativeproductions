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
    body: "We cast the spot and scout locations that feel true to the characters in your script.",
  },
  {
    name: "On set",
    body: "We work with the cast to get the timing right, down to the pause before a punchline.",
  },
  {
    name: "Production team",
    body: "We choose the crew for each spot based on the look and feel you’re after.",
  },
];
