// Only the private review build imports this file. Sizes are optical percentages
// of each logo slot, independent of the marks applied to film thumbnails.
export const credits = [
  ["espn", "ESPN", 57],
  ["disney", "Disney", 55],
  ["hgtv", "HGTV", 43],
  ["topps", "Topps", 47],
  ["dish", "DISH", 49],
  ["fox-sports", "FOX Sports", 44],
  ["wendys", "Wendy’s", 53],
  ["mercury", "Mercury Insurance", 75],
  ["wwe", "WWE", 26],
  ["spectrum-business", "Spectrum Business", 62],
  ["factor", "Factor", 67],
];

// Reading order also controls the keyboard and swipe sequence in the lightbox.
const shots = [
  ["brother-vs-brother", "HGTV", "Brother vs. Brother", ["hgtv"],
    "One of the Scott brothers lands on one knee in a cloud of dust in the warehouse."],
  ["puppy-bowl", "DISH", "Puppy Bowl", ["dish"],
    "A brown puppy rests its head on a cushion beside the TV remote.", "89% 50%"],
  ["surprise-party", "FOX Sports / DISH", "WWE Surprise Party", ["fox-sports", "wwe"],
    "Red, gold and green fireworks light up the sky over a house."],
  ["smart-play", "ESPN / Factor", "Smart Play", ["espn", "factor"],
    "A football player in eye black looks up in confusion from the sideline."],
  ["unpack-the-magic", "Topps / Disney", "Unpack the Magic", ["topps", "disney"],
    "Stitch grins beside an album of trading cards."],
  ["game-day", "Mercury Insurance", "Game Day", ["mercury"],
    "A baby in a football jersey cheers from a high chair."],
  ["mar-knows", "Topps", "Mar-Knows", ["topps"],
    "Dan Marino poses in uniform with a football and a pair of tires."],
  ["sports-fan-tv", "Spectrum Business", "Sports Fan TV", ["spectrum-business"],
    "Friends at a sports bar lean forward to catch the play."],
  ["moat", "Mercury Insurance", "Moat", ["mercury"],
    "A homeowner runs across his lawn with an alligator at his heels.", "54% 50%"],
  ["big-noon", "FOX Sports / Wendy’s", "Big Noon Kickoff", ["fox-sports", "wendys"],
    "A man holds a T-shirt cannon at the back of an SUV outside Wendy’s."],
];
// Account for enlarged details when the browser selects a responsive image.
const detailSizes = {
  "smart-play": "(max-width: 960px) 90vw, 36vw",
  "big-noon": "(max-width: 960px) 83vw, 33vw",
  moat: "(max-width: 960px) 72vw, 29vw",
};
export const films = shots.map(([still, brand, title, marks, alt, focus = "50% 50%"]) => ({
  still, brand, title, marks, alt, focus,
  hash: "#film/" + still,
  poster: "./images/" + still + ".webp",
  sizes: detailSizes[still] ?? "(max-width: 960px) 60vw, 24vw",
  width: still === "smart-play" ? 1280 : 1920,
}));

export const stories = [
  {
    key: "moat",
    brand: "Mercury Insurance",
    title: "So much for home security",
    photo: "./images/case-moat.webp",
    mark: "./marks/mercury.png",
    alt: "A homeowner feeds alligators from his lawn while his wife watches from the porch.",
    brief: "The house in Mercury’s “Moat” could be the one next door. Tidy lawn, hanging baskets, a row of alligators waiting for lunch.",
    shoot: "One wide shot keeps the homeowner, his skeptical wife and the whole feeding frenzy in frame. He’s tossing out snacks like he’s feeding goldfish. Stick around past the logo to see which guest makes it into the kitchen.",
  },
  {
    key: "brothers",
    brand: "HGTV",
    title: "Two brothers. One hammer.",
    photo: "./images/case-brothers.webp",
    mark: "./marks/hgtv.png",
    alt: "One of the Scott brothers leaps through a shaft of light above the warehouse floor.",
    brief: "How do you get Drew and Jonathan Scott to tear through a warehouse in their good clothes? Leave one hammer at the other end.",
    shoot: "HGTV’s Brother vs. Brother promo gives a sibling rivalry the full action movie treatment. Wide shots show off the flying lumber and midair flips. Then a close-up catches the quick glance sideways to see who’s ahead.",
  },
];
