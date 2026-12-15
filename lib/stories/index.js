import * as room9 from "./room9.js";
import * as lastisland from "./lastisland.js";
import * as borrowed from "./borrowed.js";

const STORIES = { [room9.id]: room9, [lastisland.id]: lastisland, [borrowed.id]: borrowed };

export function getStory(id) {
  return STORIES[id] || null;
}

// The library shelf: what every story looks like on the cover.
export function library() {
  return Object.values(STORIES).map((s) => ({ id: s.id, title: s.manifest.title, kicker: s.manifest.kicker, logline: s.manifest.logline }));
}

// What players are allowed to see about a story (no solution, no cliffhangers, no loyalties).
export function publicManifest(story) {
  const survival = story.kind === "survival";
  return {
    ...story.manifest,
    kind: story.kind || "mystery",
    episodes: story.EPISODES.map(({ n, title, window, start }) => ({ n, title, window, start })),
    people: story.PEOPLE,
    suspects: story.SUSPECTS,
    castaways: survival ? story.CASTAWAYS.map((c) => [c, story.FULL_NAMES[c]]) : story.BOARD ? story.BOARD.map((c) => [c, story.FULL_NAMES[c]]) : [],
    lovers: story.LOVERS || [],
    reservedNames: story.RESERVED_NAMES,
    opening: { text: story.OPENING.text, choices: story.OPENING.choices, summary: story.OPENING.summary, media: story.OPENING.media },
    accuseFromEpisode: survival ? story.EPISODES.length : 4,
  };
}
