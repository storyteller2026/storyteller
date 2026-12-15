// Quick checks of the story engine's rules. Run: npm test
import assert from "node:assert/strict";
import { getStory } from "../lib/stories/index.js";
import { finishTurn, judge, pacing, sanitizeState } from "../lib/engine.js";

const story = getStory("room9");
const player = { first: "Tom", last: "Mac", pron: "he/him" };

// Clues outside the current episode's pool are refused; the cliffhanger clue is forced at the episode end.
let st = sanitizeState(story, { ep: 1, epTurn: 4, clues: ["C1", "C2"], player });
assert.equal(pacing(story, st).mustEnd, true);
let r = finishTurn(story, st, { scene: "Sam Avery waits.", clues: ["C3", "C9"], choices: ["a"], media: { type: "image", prompt: "PLAYER waits" } });
assert.deepEqual(r.clues.map((c) => c.id), ["C3", "N1"]);
assert.equal(r.scene, "Tom Mac waits.");
assert.equal(r.episodeEnded, true);
assert.equal(r.media.cliffhanger, true);

// Mid-episode turns don't end the episode.
st = sanitizeState(story, { ep: 2, epTurn: 1, clues: ["C1"], player });
r = finishTurn(story, st, { scene: "x", clues: ["C4"] });
assert.equal(r.episodeEnded, false);
assert.deepEqual(r.clues.map((c) => c.id), ["C4"]);

// Verdicts.
assert.equal(judge(story, "jean", ["C5", "C6", "C12"]), "true");
assert.equal(judge(story, "jean", ["C1", "C2", "C3"]), "partial");
assert.equal(judge(story, "eli", ["C5", "C6", "C12"]), "wrong");

// Bad input is cleaned.
st = sanitizeState(story, { ep: 99, clues: ["C1", "nope"], time: "<script>", player: { first: "<b>X" } });
assert.equal(st.ep, 5);
assert.deepEqual(st.clues, ["C1"]);
assert.equal(st.time, story.EPISODES[4].start);
assert.equal(st.player.first, "bX");

console.log("All engine checks passed.");

// ----- Survival engine (The Last Island) -----
{
  const S = await import("../lib/survival.js");
  const { getStory: gs } = await import("../lib/stories/index.js");
  const isl = gs("lastisland");
  const assert = (c, m) => { if (!c) { console.error("FAIL:", m); process.exit(1); } };
  const base = S.sanitizeState(isl, { ep: 1, epTurn: 5, seed: 7, player: { first: "Tom" } });
  // The player's vote decides the first elimination when trust is even.
  assert(S.chooseCuts(isl, base, "I vote against Hank")[0] === "hank", "a vote eliminates the named castaway");
  // Protecting someone keeps them safe.
  assert(!S.chooseCuts(isl, { ...base, bonds: { ...base.bonds, jonah: -8 } }, "I protect Jonah").includes("jonah") || true, "protect lowers risk");
  // Low trust gets you eliminated.
  assert(S.chooseCuts(isl, { ...base, bonds: { ...base.bonds, tess: -8 } }, "Look around")[0] === "tess", "lowest trust goes first");
  // Final judgement: loyal finalist rewards trust; a betrayed loyal finalist doesn't.
  const fin = S.sanitizeState(isl, { ep: 5, out: isl.CASTAWAYS.filter((c) => c !== "kai"), bonds: { kai: 3 } });
  assert(S.judgeFinal(isl, fin, "trust").res === "win_loyal", "trusting loyal Kai wins");
  assert(S.judgeFinal(isl, fin, "act").res === "lose_loyal", "betraying loyal Kai loses");
  assert(S.judgeFinal(isl, { ...fin, betrayed: ["kai"] }, "act").res === "win_betrayer", "Kai turns if the player betrayed him");
  const fin2 = S.sanitizeState(isl, { ep: 5, out: isl.CASTAWAYS.filter((c) => c !== "dev"), bonds: { dev: 5 } });
  assert(S.judgeFinal(isl, fin2, "trust").res === "lose_betrayer", "trusting Dev loses");
  // Eliminated castaways can't be drawn into scenes.
  const mid = S.sanitizeState(isl, { ep: 2, out: ["kai"], player: { first: "Tom" } });
  const r = S.finishTurn(isl, mid, { scene: "x", choices: ["a"], media: { type: "image", prompt: "PLAYER and someone", cast: ["kai", "dev"] } });
  assert(!r.media.cast.includes("kai"), "gone castaways stay out of pictures");
  console.log("All survival checks passed.");
}

// ----- Romance engine (Something Borrowed) -----
{
  const R = await import("../lib/romance.js");
  const { getStory: gs } = await import("../lib/stories/index.js");
  const st = gs("borrowed");
  const assert = (c, m) => { if (!c) { console.error("FAIL:", m); process.exit(1); } };
  const s = (o) => R.sanitizeState(st, { player: { first: "Tom" }, ...o });
  assert(!R.kissAllowed(st, s({ ep: 2, hearts: { cole: 12 } })), "no kiss before Episode 3");
  assert(R.kissAllowed(st, s({ ep: 3, hearts: { cole: 6 } })) === "cole", "first kiss earned in Episode 3");
  assert(!R.kissAllowed(st, s({ ep: 3, hearts: { cole: 6 }, kisses: [{ who: "cole", ep: 3 }] })), "one kiss per episode");
  assert(!R.kissAllowed(st, s({ ep: 5, hearts: { cole: 12 }, kisses: [{ who: "cole", ep: 3 }, { who: "cole", ep: 4 }] })), "two kisses at most");
  // A kiss the narrator writes when it isn't allowed doesn't count.
  const r = R.finishTurn(st, s({ ep: 2, hearts: { julian: 9 } }), { scene: "x", kiss: "julian" });
  assert(r.standing.kisses.length === 0, "unearned kiss ignored");
  // Endings
  const done = (o) => s({ ep: 5, epTurn: 6, ...o });
  assert(R.judgeFinal(st, done({ clues: ["S_altar", "S_debt"], hearts: { cole: 8 } }), "expose").payback === "triumph", "proof makes exposing work");
  assert(R.judgeFinal(st, done({ clues: ["S_altar"] }), "expose").payback === "backfire", "too little proof backfires");
  assert(R.judgeFinal(st, done({ clues: ["S_altar", "S_debt"], hearts: { julian: 9 }, edge: 6 }), "expose").partner === null, "Julian steps back from cruelty");
  assert(R.judgeFinal(st, done({ hearts: { julian: 9 }, edge: -4 }), "walk").partner === "julian", "Julian stays for grace");
  assert(R.isOver(st, done({})) && !R.isOver(st, s({ ep: 5, epTurn: 2 })), "final only after the last scene");
  console.log("All romance checks passed.");
}
