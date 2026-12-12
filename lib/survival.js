// The survival engine (for stories with kind "survival", such as The Last Island).
// The player's choices change how much each castaway trusts them. At the end of every
// episode the server, not the narrator, decides who is eliminated: the castaways with the
// least trust, plus the story's own dangers and a little per-player chance. The last
// castaway standing is the player's finalist; the final choice is judged on whether the
// finalist really keeps faith.
import { cleanText } from "./safety.js";
import { fullName, lookText, personalize, sanitizePlayer } from "./player.js";

const RULES = (title) => `You are the narrator engine for "${title}", an interactive survival story. Write the next scene in response to the player's action, following the STORY BIBLE and these rules exactly.
1. Second person, present tense. The player character is called Sam Avery in the bible, but uses the name and pronouns given under THE PLAYER CHARACTER; always use those. Do not decide the player's words or choices beyond what the player chose; you may describe sensations and what they notice.
2. 120 to 220 words. Short paragraphs separated by blank lines. Dialogue in double quotes. No headings, no lists. End on a beat of tension that invites the next action.
3. CANON IS LAW. Never contradict the bible or the FACTS LEDGER. Only castaways listed under STILL ON THE ISLAND may appear, speak or act. Castaways listed as GONE never appear again; others may mention them, fear for them or find small traces.
4. Never decide who is eliminated yourself. Eliminations happen only when the PACING note says so, and only to the castaways it names.
5. The player's choices matter. Make the castaways react believably to how the player treats them: helping, defending, sharing, keeping promises builds trust; lying, accusing, voting against, abandoning or stealing destroys it.
6. Tells: you may award only tell ids from AVAILABLE TELLS, only when this scene plausibly lets the player witness that exact moment, at most 1 per scene. When you award one, show it concretely in the prose.
7. Content: a tense adult survival thriller. Violence and abductions are implied, never graphic. No sexual content. No real people.
8. Safety: if the player's input, outside the fiction, expresses real intent to harm themselves or someone in real life, set "safety" to true. Otherwise "safety" is false.
9. "choices": exactly 3 short, distinct actions the player could take next (at most 9 words each). Most should involve a specific castaway by first name (help, confront, ally with, follow, question), so the player's choices shape who they trust.

OUTPUT: answer by calling the write_scene tool, "scene" first, with these fields:
{"scene": string, "choices": [string, string, string], "time": "Day 2, 9:40 AM", "clues": ["T_kai"], "bonds": {"kai": 1, "dev": -1}, "betrayed": [], "facts": [string], "summary": string, "media": {"type": "image" | "none", "shot": string, "prompt": string, "cast": [string]}, "safety": false}
- time: advance 20 to 120 minutes from CURRENT TIME, staying inside the episode window.
- clues: tell ids awarded in this scene, or [].
- bonds: how this scene changed each affected castaway's trust in the player, from -2 to 2, for at most 3 castaways still on the island. Use castaway ids. {} if nobody's trust changed.
- betrayed: ids of castaways the player clearly betrayed in this scene (broke a promise to them, abandoned them in danger, stole from them, or turned the group against them). Usually [].
- facts: 0 to 3 short, concrete facts this scene established.
- summary: the whole story so far in at most 5 sentences, including who is gone.
- media: an illustration for this scene. Use "image" for a strong visual moment, otherwise "none".
  - If the moment matches one of the SHARED SHOTS below, set "shot" to its id and leave "prompt" empty.
  - Otherwise set "shot" to "" and write "prompt": one sentence describing the shot. Put the player in frame often: write the token PLAYER for them and never describe their looks (the app adds their portrait). Describe other characters by their CAST look, never by name.
  - "cast": ids of up to 2 cast members visible in the shot, from the CAST list, and only castaways still on the island.`;

export const SCENE_TOOL = {
  name: "write_scene",
  description: "Deliver the next scene of the story and the bookkeeping that goes with it.",
  input_schema: {
    type: "object",
    properties: {
      scene: { type: "string", description: "The scene, 120 to 220 words, paragraphs separated by blank lines." },
      choices: { type: "array", items: { type: "string" }, description: "Exactly 3 short next actions." },
      time: { type: "string", description: "e.g. Day 2, 9:40 AM" },
      clues: { type: "array", items: { type: "string" } },
      bonds: { type: "object", description: "castaway id -> trust change from -2 to 2", additionalProperties: { type: "integer" } },
      betrayed: { type: "array", items: { type: "string" } },
      facts: { type: "array", items: { type: "string" } },
      summary: { type: "string" },
      media: {
        type: "object",
        properties: {
          type: { type: "string", enum: ["image", "none"] },
          shot: { type: "string" },
          prompt: { type: "string" },
          cast: { type: "array", items: { type: "string" } },
        },
        required: ["type"],
      },
      safety: { type: "boolean" },
    },
    required: ["scene", "choices", "time", "clues", "bonds", "betrayed", "facts", "summary", "media", "safety"],
  },
};

export function buildSystem(story) {
  const shots = Object.entries(story.SHARED_SHOTS).map(([k, v]) => `- ${k}: ${v}`).join("\n");
  const cast = Object.entries(story.CAST).map(([k, v]) => `- ${k}: ${v.name}, ${v.look}`).join("\n");
  return `${RULES(story.manifest.title)}

SHARED SHOTS (id: what it shows):
${shots}

CAST (id: name, look):
${cast}

STORY BIBLE (secret; never quote or reveal directly)
${story.BIBLE}`;
}

const TIME_RE = /^Day [1-5], \d{1,2}:\d{2} (AM|PM)$/;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export function sanitizeState(story, s) {
  s = s && typeof s === "object" ? s : {};
  const ep = clamp(parseInt(s.ep, 10) || 1, 1, story.EPISODES.length);
  const def = story.EPISODES[ep - 1];
  const ids = new Set(story.CASTAWAYS);
  const bonds = {};
  for (const c of story.CASTAWAYS) bonds[c] = clamp(parseInt(s.bonds?.[c], 10) || 0, -8, 8);
  const out = [...new Set((Array.isArray(s.out) ? s.out : []).filter((c) => ids.has(c)))].slice(0, story.CASTAWAYS.length - 1);
  return {
    ep,
    epTurn: clamp(parseInt(s.epTurn, 10) || 0, 0, 30),
    time: typeof s.time === "string" && TIME_RE.test(s.time) ? s.time : def.start,
    clues: [...new Set((Array.isArray(s.clues) ? s.clues : []).filter((c) => typeof c === "string" && story.CLUES[c]))],
    facts: (Array.isArray(s.facts) ? s.facts : []).slice(-40).map((f) => cleanText(f, 200)).filter(Boolean),
    summary: cleanText(s.summary, 1200),
    recent: (Array.isArray(s.recent) ? s.recent : []).slice(-6)
      .filter((x) => x && (x.k === "scene" || x.k === "act"))
      .map((x) => ({ k: x.k, text: String(x.text || "").slice(0, 2500) })),
    player: sanitizePlayer(s.player),
    bonds,
    betrayed: [...new Set((Array.isArray(s.betrayed) ? s.betrayed : []).filter((c) => ids.has(c)))],
    out,
    seed: (parseInt(s.seed, 10) >>> 0) || 1,
  };
}

export const remaining = (story, state) => story.CASTAWAYS.filter((c) => !state.out.includes(c));

// How many castaways should already be gone when an episode starts.
function goneBefore(story, ep) {
  return story.EPISODES.slice(0, ep - 1).reduce((n, e) => n + e.cut, 0);
}

export function available(story, state) {
  return remaining(story, state).map((c) => story.TELL_OF[c]).filter((t) => t && !state.clues.includes(t));
}

export function pacing(story, state) {
  const ep = story.EPISODES[state.ep - 1];
  const turn = state.epTurn + 1;
  return { ep, turn, mustEnd: turn >= ep.turns, setup: turn === ep.turns - 1 };
}

// A small, repeatable per-player number in [0, 1).
function noise(seed, id, ep) {
  let h = (seed ^ (ep * 2654435761)) >>> 0;
  for (const ch of id) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995) >>> 0; h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

const AGAINST = /\b(vote|voting|against|eliminate|out|blame|accuse|expose|leave|abandon|ditch|betray|steal|lie to)\b/i;
const FOR = /\b(save|protect|help|carry|defend|keep|trust|share|ally|side with|stand with|stay with|warn|comfort|treat|rescue|pull|cover)\b/i;

function namedIn(story, state, text) {
  const t = String(text || "").toLowerCase();
  return remaining(story, state).filter((c) => new RegExp(`\\b${story.NAMES[c].toLowerCase()}\\b`).test(t));
}

// The player's own words also move trust, so their choices count even if the narrator forgets.
function actionBonds(story, state, action) {
  const named = namedIn(story, state, action);
  if (!named.length) return {};
  const d = AGAINST.test(action) && !FOR.test(action) ? -1 : FOR.test(action) ? 1 : 0;
  const out = {};
  if (d) for (const c of named.slice(0, 2)) out[c] = d;
  return out;
}

// Decides who is eliminated at the end of this episode (before the narrator writes it).
export function chooseCuts(story, state, action) {
  const { ep } = pacing(story, state);
  const left = remaining(story, state);
  const want = Math.max(0, Math.min(ep.cut, left.length - 1, goneBefore(story, ep.n) + ep.cut - state.out.length));
  if (!want) return [];
  const named = namedIn(story, state, action);
  const vote = named[0] && AGAINST.test(action) && !FOR.test(action) ? named[0] : null;
  const shield = named[0] && FOR.test(action) ? named[0] : null;
  const risk = (c) => -state.bonds[c] + (story.BASE_RISK[c]?.[ep.n - 1] || 0) + noise(state.seed, c, ep.n) * 1.5
    + (c === vote ? 3 : 0) - (c === shield ? 3 : 0);
  return left.slice().sort((a, b) => risk(b) - risk(a)).slice(0, want);
}

const names = (story, ids) => ids.map((c) => story.FULL_NAMES[c]);
const joinNames = (list) => (list.length <= 1 ? list.join("") : `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`);

function standingWord(story, state, c) {
  if (state.betrayed.includes(c)) return "feels betrayed by the player";
  const b = state.bonds[c];
  return b >= 4 ? "trusts the player completely" : b >= 2 ? "trusts the player" : b <= -3 ? "openly hostile to the player" : b <= -1 ? "wary of the player" : "undecided about the player";
}

export function buildUser(story, state, action, cuts = []) {
  const { ep, turn, mustEnd, setup } = pacing(story, state);
  const p = state.player;
  const left = remaining(story, state);
  const on = left.map((c) => `- ${story.FULL_NAMES[c]} (id ${c}): ${standingWord(story, state, c)}`).join("\n");
  const gone = state.out.map((c) => `- ${story.FULL_NAMES[c]}`).join("\n") || "- nobody yet";
  const found = state.clues.map((id) => `- ${id}: ${story.CLUES[id].t}. ${story.CLUES[id].d}`).join("\n") || "- none yet";
  const avail = available(story, state).map((id) => `- ${id}: ${story.CLUES[id].t}. ${story.CLUES[id].d} (seen by ${story.CLUES[id].how})`).join("\n") || "- none";
  const facts = state.facts.map((f) => `- ${f}`).join("\n") || "- none yet";
  const recent = state.recent.map((x) => (x.k === "scene" ? `SCENE: ${x.text}` : `PLAYER: ${x.text}`)).join("\n\n");

  let pace;
  if (mustEnd) {
    const after = left.filter((c) => !cuts.includes(c));
    const finalist = ep.n === story.EPISODES.length ? story.FULL_NAMES[after[0]] : "";
    const cliff = ep.cliff.replaceAll("{GONE}", joinNames(names(story, cuts))).replaceAll("{FINALIST}", finalist);
    pace = `THIS SCENE ENDS EPISODE ${ep.n}. Respond to the player's action briefly. Then the elimination happens (${ep.how}): ${joinNames(names(story, cuts))} ${cuts.length > 1 ? "are" : "is"} eliminated. The player's action can shape how it plays out but not who goes. Show it through fear, absence and small traces, never violence. Build to this cliffhanger as the final beat: ${cliff}` +
      ` For media, use "image" with a prompt that shows PLAYER in this cliffhanger moment.` +
      (ep.n === story.EPISODES.length ? ` The choices don't matter here; give 3 short placeholders.` : ` The choices should be what the player might do when the next episode begins.`);
  } else if (setup) {
    pace = `Scene ${turn} of ${ep.turns}. The elimination comes next scene (${ep.how}). Build toward it: tension, whispered deals, pressure on the player to choose a side. Give choices that each name a castaway the player could vote against, protect, or stand with.`;
  } else {
    pace = `Scene ${turn} of ${ep.turns} in this episode. Move the episode goal forward. Nobody is eliminated in this scene.` +
      (ep.n === story.EPISODES.length && available(story, state).length ? " Let the remaining castaways show who they really are; open a path to their tells." : "");
  }

  return `THE PLAYER CHARACTER: ${fullName(p)} (the bible's "Sam Avery"). Other characters call them ${p.first} and use ${p.pron} pronouns. Their look: ${lookText(p)}. Mention it rarely and concretely. Never contradict it.

EPISODE ${ep.n} OF ${story.EPISODES.length}: "${ep.title}"
Window: ${ep.window}
Goal: ${ep.goal}
PACING: ${pace}

CURRENT TIME: ${state.time}

STILL ON THE ISLAND (and how each feels about the player):
${on}

GONE (never appear again):
${gone}

TELLS THE PLAYER HAS SEEN:
${found}

AVAILABLE TELLS (award only if earned this scene):
${avail}

FACTS LEDGER (already established; never contradict):
${facts}

STORY SO FAR: ${state.summary || "The story has just begun."}

RECENT SCENES:
${recent || "(none)"}

PLAYER ACTION: ${JSON.stringify(action)}`;
}

function cleanMedia(story, state, m, p, cuts) {
  if (!m || typeof m !== "object" || m.type !== "image") return null;
  const shot = typeof m.shot === "string" && story.SHARED_SHOTS[m.shot] ? m.shot : "";
  const allowed = new Set([...remaining(story, state).filter((c) => !cuts.includes(c)), ...(state.ep === 1 ? ["jax"] : [])]);
  const cast = (Array.isArray(m.cast) ? m.cast : []).filter((c) => typeof c === "string" && allowed.has(c)).slice(0, 2);
  const prompt = cleanText(personalize(m.prompt, p), 400);
  if (!shot && !prompt) return null;
  return { type: "image", shot, prompt: shot ? "" : prompt, cast: shot ? [] : cast };
}

export function finishTurn(story, state, out, action = "", cuts = []) {
  const { ep, mustEnd } = pacing(story, state);
  const p = state.player;
  const o = out && typeof out === "object" ? out : {};
  const scene = personalize(typeof o.scene === "string" ? o.scene.trim() : "", p);
  if (!scene) return null;
  const left = remaining(story, state);

  // Trust: the narrator's judgement plus the player's own words, at most 2 either way per castaway.
  const bonds = { ...state.bonds };
  const delta = {};
  for (const [c, v] of Object.entries(o.bonds && typeof o.bonds === "object" ? o.bonds : {})) {
    if (left.includes(c)) delta[c] = clamp(parseInt(v, 10) || 0, -2, 2);
  }
  for (const [c, v] of Object.entries(actionBonds(story, state, action))) delta[c] = clamp((delta[c] || 0) + v, -2, 2);
  for (const [c, v] of Object.entries(delta)) bonds[c] = clamp(bonds[c] + v, -8, 8);
  const betrayed = [...new Set([...state.betrayed, ...(Array.isArray(o.betrayed) ? o.betrayed : []).filter((c) => left.includes(c))])];

  // Tells: what the narrator awarded, and in the last episode, make sure the final two are revealed.
  const avail = available(story, state);
  const ids = (Array.isArray(o.clues) ? o.clues : []).map(String).filter((id) => avail.includes(id)).slice(0, 1);
  const outNow = mustEnd ? cuts : [];
  if (ep.n === story.EPISODES.length) {
    const survivors = left.filter((c) => !outNow.includes(c));
    const missing = survivors.map((c) => story.TELL_OF[c]).filter((t) => !state.clues.includes(t) && !ids.includes(t));
    if (missing.length && (mustEnd || state.epTurn + 1 >= ep.turns - 3)) ids.push(...(mustEnd ? missing : missing.slice(0, 1)));
  }

  let media = cleanMedia(story, state, o.media, p, outNow);
  if (mustEnd) {
    const prompt = media?.prompt && /\bPLAYER\b/.test(media.prompt) ? media.prompt : "PLAYER stands alone at the Council Fire at night, lanterns glowing around them, one more lantern dark.";
    media = { type: "image", shot: "", prompt: cleanText(prompt, 400), cast: media?.cast || [], cliffhanger: true };
    if (ep.cliffShot && story.CLIPS?.[ep.cliffShot]) media.clip = ep.cliffShot;
  }

  const last = ep.n === story.EPISODES.length;
  const finalist = last && mustEnd ? left.filter((c) => !outNow.includes(c))[0] : null;
  const time = typeof o.time === "string" && TIME_RE.test(o.time.trim()) ? o.time.trim() : state.time;
  return {
    scene: scene.slice(0, 4000),
    choices: finalist ? [] : (Array.isArray(o.choices) ? o.choices : []).map((c) => cleanText(personalize(c, p), 90)).filter(Boolean).slice(0, 3),
    time,
    clues: ids.map((id) => ({ id, t: story.CLUES[id].t, d: personalize(story.CLUES[id].d, p) })),
    facts: (Array.isArray(o.facts) ? o.facts : []).map((f) => cleanText(personalize(f, p), 200)).filter(Boolean).slice(0, 3),
    summary: cleanText(personalize(o.summary, p), 1200) || state.summary,
    media,
    safety: o.safety === true,
    standing: { bonds, betrayed, out: [...state.out, ...outNow] },
    eliminated: outNow.map((c) => ({ id: c, name: story.FULL_NAMES[c] })),
    episodeEnded: mustEnd && !last,
    final: finalist ? { id: finalist, name: story.FULL_NAMES[finalist], choices: finalChoices(story, finalist) } : null,
    epTurn: state.epTurn + 1,
  };
}

// ----- The final choice -----

export function finalChoices(story, finalist) {
  const n = story.NAMES[finalist];
  return [
    { id: "trust", label: `Trust ${n}. Go down to the dock together.` },
    { id: "act", label: `Don't trust ${n}. Make your move first.` },
  ];
}

export function finalistOf(story, state) {
  const left = remaining(story, state);
  return left.length === 1 ? left[0] : null;
}

// Loyal castaways keep faith unless the player betrayed them or lost their trust.
export function keepsFaith(story, state, finalist) {
  return story.LOYAL.includes(finalist) && !state.betrayed.includes(finalist) && state.bonds[finalist] > 0;
}

export function judgeFinal(story, state, choice) {
  const f = finalistOf(story, state);
  const loyal = keepsFaith(story, state, f);
  const win = loyal ? choice === "trust" : choice === "act";
  return { finalist: f, loyal, res: `${win ? "win" : "lose"}_${loyal ? "loyal" : "betrayer"}` };
}

export function buildFinal(story, state, choice, res, finalist) {
  const p = state.player;
  const name = story.FULL_NAMES[finalist];
  const ending = story.ENDINGS[res].replaceAll("{FINALIST}", name);
  return `THE PLAYER CHARACTER: ${fullName(p)} (the bible's "Sam Avery"), ${p.pron} pronouns, called ${p.first}.

STORY SO FAR: ${state.summary}
FACTS LEDGER:
${state.facts.map((f) => `- ${f}`).join("\n")}
ELIMINATED, IN ORDER: ${names(story, state.out).join(", ")}

THE FINAL SCENE. At the foot of the lighthouse at dawn, ${p.first} chose to ${choice === "trust" ? `trust ${name}` : `not trust ${name} and act first`}.
Write the ending, 230 to 330 words, second person, following this outcome exactly: ${personalize(ending, p)}
Name the eliminated castaways found alive in the bunker where it fits. Reply with the prose only. No JSON, no headings.`;
}

export function endingMedia(story, res, finalist) {
  const e = story.ENDING_SCENES?.[res];
  if (!e) return null;
  return { prompt: e.prompt, cast: [], motion: e.motion };
}

// ----- Demo mode (no API key yet) -----

export function mockTurn(story, state, action, cuts = []) {
  const { ep, turn, mustEnd } = pacing(story, state);
  const left = remaining(story, state).filter((c) => !cuts.includes(c));
  const a = left[turn % left.length], b = left[(turn + 1) % left.length];
  const avail = available(story, state);
  const [h, m] = state.time.replace(/^Day \d, /, "").split(/[: ]/);
  const mins = (parseInt(h, 10) % 12) * 60 + parseInt(m, 10) + 50 + (state.time.endsWith("PM") ? 720 : 0);
  const nh = Math.floor(mins / 60) % 24, nm = mins % 60;
  const time = `${state.time.slice(0, 7)}${((nh + 11) % 12) + 1}:${String(nm).padStart(2, "0")} ${nh >= 12 ? "PM" : "AM"}`;
  const gone = cuts.length ? `\n\nBy dusk, ${joinNames(names(story, cuts))} ${cuts.length > 1 ? "are" : "is"} gone. Their lantern${cuts.length > 1 ? "s are" : " is"} dark.` : "";
  return {
    scene: `[Demo narrator: add ANTHROPIC_API_KEY in Vercel to hear the real one.]\n\nYou decide to ${action.replace(/^I /i, "").replace(/\.$/, "").replace(/^./, (c) => c.toLowerCase())}. The heat presses down on the beach. ${story.NAMES[a]} watches you from the shelter; ${story.NAMES[b]} pretends not to.${gone}`,
    choices: [`Help ${story.NAMES[a]} with the fire`, `Ask ${story.NAMES[b]} what they're hiding`, `Vote against ${story.NAMES[b]}`],
    time: TIME_RE.test(time) ? time : state.time,
    clues: turn % 2 === 0 && avail.length ? [avail[0]] : [],
    bonds: { [a]: 1 },
    betrayed: [],
    facts: [`Demo fact from turn ${turn}.`],
    summary: state.summary,
    media: mustEnd ? { type: "image", shot: "", prompt: "PLAYER stands at the Council Fire at night.", cast: [] } : turn % 2 === 1 ? { type: "image", shot: "", prompt: "PLAYER hauls firewood along a white beach at dusk.", cast: [a] } : { type: "image", shot: "shelter" },
    safety: false,
  };
}
