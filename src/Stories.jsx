import { review } from "./preview";

// Keep these sample campaigns exclusive to the case studies.
export const stories = [
  {
    key: "good-boy",
    brand: "Good Boy",
    title: "Eyes on the duck",
    alt: "A trainer holds a yellow rubber duck above the camera while a golden retriever puppy watches from the tub.",
    brief: "The last shot called for a puppy to look straight into the camera with a crown of bubbles still on his head.",
    shoot: "A stuffed dog stood in while the crew lit the tub. Once our puppy was in place, his trainer held a rubber duck just above the lens. The first squeak got us the look.",
  },
  {
    key: "luma",
    brand: "Luma",
    title: "The splash test",
    alt: "A studio camera frames a splash around a Luma can suspended over a tabletop of cut blood oranges.",
    brief: "Luma wanted a wave of blood orange soda to wrap around the can. The trick was keeping the label readable as the liquid hit.",
    shoot: "We fixed the can at an angle and sent the splash just behind it. With the camera locked in place, the editor could pair the best splash with a clean take of the label.",
  },
];

function Story({ story }) {
  return <article className="story" aria-labelledby={story.key + "-title"}>
    <div className="story-photo" data-reveal>
      <img src={story.photo ?? "/stills/" + story.key + "-set.webp"} alt={story.alt} width={story.photo ? 1920 : 1536} height={story.photo ? 1080 : 1024} loading="lazy" />
    </div>
    <div className="story-copy" data-reveal>
      <div>
        <img src={story.mark ?? "/clients/" + story.key + ".svg"} alt={story.brand} loading="lazy" />
        <h2 id={story.key + "-title"}>{story.title}</h2>
        <p>{story.brief}</p>
        <p>{story.shoot}</p>
      </div>
    </div>
  </article>;
}

export function Stories() {
  return <section id="stories" aria-label="Case studies">
    {(review?.stories ?? stories).map(story => <Story key={story.key} story={story} />)}
  </section>;
}
