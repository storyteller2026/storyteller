// The romance engine (for stories with kind "romance", such as Something Borrowed).
// Hidden scores the reader moves with every choice:
//   heart: how far each love interest has fallen for the reader (0 to 12)
//   edge:  how ruthless (+) or gracious (-) the reader plays the revenge (-8 to 8)
// The server decides when a real kiss is allowed (at most two, both earned), forces the
// story's big reveals at the right cliffhangers, and judges the final choice at the altar
// into an ending: how the payback lands, and who the reader leaves with.
import { cleanText } from "./safety.js";
import { fullName, lookText, personalize, sanitizePlayer } from "./player.js";

const RULES = (title) => `You are the narrator engine for "${title}", an interactive revenge romance rated PG-13. Write the next scene in response to the player's action, following the STORY BIBLE and these rules exactly.
1. Second person, present tense. The player character is called Sam Avery in the bible, but uses the name and pronouns given under THE PLAYER CHARACTER; always use those. Do not decide the player's words or feelings beyond what the player chose; you may describe sensations and what they notice.
2. 120 to 220 words. Short paragraphs separated by blank lines. Dialogue in double quotes. No headings, no lists. End on a beat that pulls the reader forward: a look, a line, an interruption, a secret half-glimpsed.
3. CANON IS LAW. Never contradict the bible or the FACTS LEDGER. Never reveal a secret from THE TRUTH unless it is in PROOF FOUND or you are awarding it now.
4. SLOW BURN: build attraction through charged looks, banter, accidental touches and standing too close. Follow the KISS note in PACING exactly: when a kiss is not allowed, the most that can happen is an almost-kiss that gets interrupted. When one is allowed and the player moves toward it, write one tender or electric kiss. Anything beyond kissing fades to black, then shows the morning after. Never explicit: no nudity, no sex on the page.
5. JEALOUSY: whenever Grant sees the player close to Cole or Julian, show his jealousy.
6. PAYBACK is social and professional: composure, brilliance, the truth. Never violence or crimes.
7. Proof: you may award only proof ids from AVAILABLE PROOF, only when this scene plausibly lets the player find that exact thing, at most 1 per scene. When you award one, show the discovery concretely.
8. Safety: if the player's input, outside the fiction, expresses real intent to harm themselves or someone in real life, set "safety" to true. Otherwise "safety" is false.
9. "choices": exactly 3 short, distinct actions (at most 9 words each). Usually include one that leans toward romance, one that leans toward payback, and one wildcard.

OUTPUT: answer by calling the write_scene tool, "scene" first, with these fields:
{"scene": string, "choices": [string, string, string], "time": "Day 2, 9:40 PM", "clues": ["S_texts"], "heart": {"cole": 1}, "edge": 0, "kiss": "", "facts": [string], "summary": string, "media": {"type": "image" | "none", "shot": string, "prompt": string, "cast": [string]}, "safety": false}
- time: advance 30 minutes to a few hours from CURRENT TIME, staying inside the episode window.
- clues: proof ids awarded in this scene, or [].
- heart: how this scene changed Cole's and/or Julian's feelings for the player, from -1 to 2 each. {} if neither.
- edge: +1 if the player acted ruthless, scheming or cutting toward Grant or Lila in this scene, -1 if gracious, forgiving or kind to them, 0 otherwise.
- kiss: "cole" or "julian" only if a real kiss happened in this scene (only when allowed), otherwise "".
- facts: 0 to 3 short, concrete facts this scene established.
- summary: the whole story so far in at most 5 sentences.
- media: an illustration for this scene. Use "image" for a strong visual moment, otherwise "none".
  - If the moment matches one of the SHARED SHOTS below, set "shot" to its id and leave "prompt" empty.
  - Otherwise set "shot" to "" and write "prompt": one sentence describing the shot. Put the player in frame often: write the token PLAYER for them and never describe their looks (the app adds their portrait). Describe other characters by their CAST look, never by name. Keep romantic shots tasteful.
  - "cast": ids of up to 2 cast members visible in the shot, from the CAST list.`;

export const SCENE_TOOL = {
  name: "write_scene",
  description: "Deliver the next scene of the story and the bookkeeping that goes with it.",
  input_schema: {
    type: "object",
    properties: {
      scene: { type: "string", description: "The scene, 120 to 220 words, paragraphs separated by blank lines." },
      choices: { type: "array", items: { type: "string" }, description: "Exactly 3 short next actions." },
      time: { type: "string", description: "e.g. Day 2, 9:40 PM" },
      clues: { type: "array", items: { type: "string" } },
      heart: { type: "object", description: "cole/julian -> change from -1 to 2", additionalProperties: { type: "integer" } },
      edge: { type: "integer", description: "-1, 0 or 1" },
      kiss: { type: "string", description: "\"cole\", \"julian\" or \"\"" },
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
    required: ["scene", "choices", "time", "clues", "heart", "edge", "kiss", "facts", "summary", "media", "safety"],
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

const TIME_RE = /^Day [1-7], \d{1,2}:\d{2} (AM|PM)$/;
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

export function sanitizeState(story, s) {
  s = s && typeof s === "object" ? s : {};
  const ep = clamp(parseInt(s.ep, 10) || 1, 1, story.EPISODES.length);
  const def = story.EPISODES[ep - 1];
  const hearts = {};
  for (const c of story.LOVERS) hearts[c] = clamp(parseInt(s.hearts?.[c], 10) || 0, 0, 12);
  const kisses = (Array.isArray(s.kisses) ? s.kisses : [])
    .filter((k) => k && story.LOVERS.includes(k.who)).slice(0, 2)
    .map((k) => ({ who: k.who, ep: clamp(parseInt(k.ep, 10) || 1, 1, story.EPISODES.length) }));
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
    player: { ...sanitizePlayer(s.player), ...(story.manifest.playerLock || {}) },
    hearts,
    edge: clamp(parseInt(s.edge, 10) || 0, -8, 8),
    kisses,
  };
}

export function pacing(story, state) {
  const ep = story.EPISODES[state.ep - 1];
  const turn = state.epTurn + 1;
  return { ep, turn, mustEnd: turn >= ep.turns };
}

// The story is over once the last episode's final scene has been written.
export function isOver(story, state) {
  return state.ep === story.EPISODES.length && state.epTurn >= story.EPISODES[state.ep - 1].turns;
}

export function available(story, state) {
  const { ep } = pacing(story, state);
  return ep.pool.filter((id) => !state.clues.includes(id));
}

// Who the reader is closest to, if anyone.
export function leading(story, state) {
  const [a, b] = story.LOVERS;
  const top = state.hearts[a] >= state.hearts[b] ? a : b;
  return state.hearts[top] > 0 ? top : null;
}

// A real kiss: from Episode 3, with the love interest the reader is closest to, once their
// heart is high enough, at most one per episode and two in all.
export function kissAllowed(story, state) {
  if (state.ep < 3 || state.kisses.length >= 2 || state.kisses.some((k) => k.ep === state.ep)) return null;
  const who = leading(story, state);
  const need = state.kisses.length ? 8 : 5;
  return who && state.hearts[who] >= need ? who : null;
}

const WARM = /\b(kiss|flirt|dance|hold|touch|lean|stay|walk with|sit with|help|thank|laugh|tease|join|invite|drink with|confide|trust|ride|sail|swim|dinner|follow)\b/i;
const COLD = /\b(ignore|avoid|reject|push away|leave|snap at|insult|walk away from|turn down)\b/i;
const CRUEL = /\b(expose|humiliate|sabotage|revenge|ruin|steal|blackmail|leak|embarrass|destroy|spill|frame|threaten|lie to)\b/i;
const KIND = /\b(forgive|spare|comfort|help (lila|grant)|kind|apologi[sz]e|let it go|congratulate|wish (them|her|him) well)\b/i;

function actionScores(story, action) {
  const t = String(action || "");
  const heart = {};
  for (const c of story.LOVERS) {
    if (!new RegExp(`\\b${story.NAMES[c]}\\b`, "i").test(t)) continue;
    heart[c] = COLD.test(t) && !WARM.test(t) ? -1 : WARM.test(t) ? 1 : 0;
  }
  const edge = CRUEL.test(t) ? 1 : KIND.test(t) ? -1 : 0;
  return { heart, edge };
}

function heartWord(n) {
  return n >= 10 ? "falling hard for the player" : n >= 7 ? "clearly falling for the player" : n >= 4 ? "drawn to the player" : n >= 1 ? "curious about the player" : "barely knows the player";
}

export function buildUser(story, state, action) {
  const { ep, turn, mustEnd } = pacing(story, state);
  const p = state.player;
  const found = state.clues.map((id) => `- ${id}: ${story.CLUES[id].t}. ${story.CLUES[id].d}`).join("\n") || "- none yet";
  const avail = available(story, state).map((id) => `- ${id}: ${story.CLUES[id].t}. ${story.CLUES[id].d} (found by ${story.CLUES[id].how})`).join("\n") || "- none this episode";
  const facts = state.facts.map((f) => `- ${f}`).join("\n") || "- none yet";
  const recent = state.recent.map((x) => (x.k === "scene" ? `SCENE: ${x.text}` : `PLAYER: ${x.text}`)).join("\n\n");
  const hearts = story.LOVERS.map((c) => `- ${story.FULL_NAMES[c]}: ${heartWord(state.hearts[c])}${state.kisses.some((k) => k.who === c) ? " (they have kissed)" : ""}`).join("\n");
  const style = state.edge >= 4 ? "ruthless" : state.edge >= 2 ? "sharp" : state.edge <= -3 ? "gracious" : state.edge <= -1 ? "restrained" : "undecided";
  const kiss = kissAllowed(story, state);
  const kissNote = kiss
    ? `KISS: allowed this scene with ${story.FULL_NAMES[kiss]} only, and only if the player's action moves toward them. Otherwise keep it an almost-kiss.`
    : `KISS: not allowed this scene. At most an almost-kiss that gets interrupted.`;

  let pace;
  if (mustEnd) {
    pace = `THIS SCENE ENDS EPISODE ${ep.n}. Respond to the player's action briefly, then build to this cliffhanger as the final beat: ${ep.cliff} For media, use "image" with a prompt that shows PLAYER in this cliffhanger moment.` +
      (ep.n === story.EPISODES.length ? " The choices don't matter here; give 3 short placeholders." : " The choices should be what the player might do when the next episode begins.");
  } else {
    pace = `Scene ${turn} of ${ep.turns} in this episode. Move the episode goal forward.`;
  }

  return `THE PLAYER CHARACTER: ${fullName(p)} (the bible's "Sam Avery"). Other characters call them ${p.first} and use ${p.pron} pronouns. Their look: ${lookText(p)}. Mention it rarely and concretely. Never contradict it.

EPISODE ${ep.n} OF ${story.EPISODES.length}: "${ep.title}"
Window: ${ep.window}
Goal: ${ep.goal}
PACING: ${pace}
${kissNote}

CURRENT TIME: ${state.time}

THE LOVE INTERESTS:
${hearts}
THE PLAYER'S REVENGE STYLE SO FAR: ${style}

PROOF FOUND:
${found}

AVAILABLE PROOF (award only if earned this scene):
${avail}

FACTS LEDGER (already established; never contradict):
${facts}

STORY SO FAR: ${state.summary || "The story has just begun."}

RECENT SCENES:
${recent || "(none)"}

PLAYER ACTION: ${JSON.stringify(action)}`;
}

function cleanMedia(story, m, p) {
  if (!m || typeof m !== "object" || m.type !== "image") return null;
  const shot = typeof m.shot === "string" && story.SHARED_SHOTS[m.shot] ? m.shot : "";
  const cast = (Array.isArray(m.cast) ? m.cast : []).filter((c) => typeof c === "string" && story.CAST[c]).slice(0, 2);
  const prompt = cleanText(personalize(m.prompt, p), 400);
  if (!shot && !prompt) return null;
  return { type: "image", shot, prompt: shot ? "" : prompt, cast: shot ? [] : cast };
}

export function finishTurn(story, state, out, action = "") {
  const { ep, mustEnd } = pacing(story, state);
  const p = state.player;
  const o = out && typeof out === "object" ? out : {};
  const scene = personalize(typeof o.scene === "string" ? o.scene.trim() : "", p);
  if (!scene) return null;

  // Hearts and edge: the narrator's judgement plus the player's own words.
  const a = actionScores(story, action);
  const hearts = { ...state.hearts };
  for (const c of story.LOVERS) {
    const d = clamp((parseInt(o.heart?.[c], 10) || 0) + (a.heart[c] || 0), -1, 2);
    hearts[c] = clamp(hearts[c] + d, 0, 12);
  }
  const edge = clamp(state.edge + clamp((parseInt(o.edge, 10) || 0) + a.edge, -1, 1), -8, 8);
  const allowed = kissAllowed(story, state);
  const kisses = state.kisses.slice();
  if (allowed && o.kiss === allowed) { kisses.push({ who: allowed, ep: state.ep }); hearts[allowed] = clamp(hearts[allowed] + 1, 0, 12); }

  // Proof: what the narrator awarded, plus the story's own reveals at the cliffhangers.
  const avail = available(story, state);
  const ids = (Array.isArray(o.clues) ? o.clues : []).map(String).filter((id) => avail.includes(id)).slice(0, 1);
  if (mustEnd && ep.cliffClue && !state.clues.includes(ep.cliffClue) && !ids.includes(ep.cliffClue)) ids.push(ep.cliffClue);

  let media = cleanMedia(story, o.media, p);
  if (mustEnd) {
    const prompt = media?.prompt && /\bPLAYER\b/.test(media.prompt) ? media.prompt : "PLAYER stands alone on the veranda of a white mansion at night, Spanish moss stirring in the oaks, lost in thought.";
    media = { type: "image", shot: "", prompt: cleanText(prompt, 400), cast: media?.cast || [], cliffhanger: true };
    if (ep.cliffShot && story.CLIPS?.[ep.cliffShot]) media.clip = ep.cliffShot;
  }

  const last = ep.n === story.EPISODES.length;
  const time = typeof o.time === "string" && TIME_RE.test(o.time.trim()) ? o.time.trim() : state.time;
  return {
    scene: scene.slice(0, 4000),
    choices: last && mustEnd ? [] : (Array.isArray(o.choices) ? o.choices : []).map((c) => cleanText(personalize(c, p), 90)).filter(Boolean).slice(0, 3),
    time,
    clues: ids.map((id) => ({ id, t: story.CLUES[id].t, d: personalize(story.CLUES[id].d, p) })),
    facts: (Array.isArray(o.facts) ? o.facts : []).map((f) => cleanText(personalize(f, p), 200)).filter(Boolean).slice(0, 3),
    summary: cleanText(personalize(o.summary, p), 1200) || state.summary,
    media,
    safety: o.safety === true,
    standing: { hearts, edge, kisses },
    kissed: kisses.length > state.kisses.length ? story.FULL_NAMES[kisses[kisses.length - 1].who] : null,
    episodeEnded: mustEnd && !last,
    final: last && mustEnd ? finalPrompt(story) : null,
    epTurn: state.epTurn + 1,
  };
}

// ----- The final choice at the altar -----

export function finalPrompt(story) {
  return {
    prompt: "\"Speak now, or forever hold your peace.\" Every head turns toward you. Check the proof in your notebook, then choose.",
    choices: [
      { id: "expose", label: "Stand up and speak now, in front of everyone." },
      { id: "quiet", label: "Hand Lila's father the proof, right there in the front row." },
      { id: "walk", label: "Hold your peace and walk out of the oak grove." },
    ],
  };
}

export function judgeFinal(story, state, choice) {
  const proof = story.KEY_PROOF.filter((id) => state.clues.includes(id));
  const money = state.clues.includes("S_debt") || state.clues.includes("S_texts");
  const payback = choice === "expose" ? (proof.length >= 2 ? "triumph" : "backfire")
    : choice === "quiet" ? (money ? "quiet" : "fizzle")
    : "free";
  // The partner: the love interest the reader is closest to, if their heart is high enough.
  let partner = leading(story, state);
  if (partner && state.hearts[partner] < 5) partner = null;
  // Julian can't stomach cruelty: a ruthless public takedown costs him.
  if (partner === "julian" && choice === "expose" && state.edge >= 4) partner = null;
  // Cole stays loyal whatever happens; a public backfire still hurts if he barely knows you.
  if (partner === "cole" && payback === "backfire" && state.hearts.cole < 7) partner = null;
  const won = payback !== "backfire";
  return { payback, partner, won, proof };
}

const PAYBACK = {
  triumph: (s, proof) => `Sam stands, calm and devastating, and lays it out in front of two hundred guests: ${proof}. The ceremony collapses into gasps. Harlan Prescott tears up the bailout on the spot; Lila's mask slips in public; Grant is left alone at the altar, exactly where he left Sam. Sam takes the pearl comb back from Lila's hair, gently, and walks away.`,
  backfire: () => `Sam stands and objects, but without enough proof it sounds like jealousy. Whispers turn on Sam; Lila dabs her eyes beautifully; the wedding goes on. Sam leaves with their dignity bruised but intact, and later that night Miss Dot quietly returns the pearl comb: "She left it on the vanity, honey. Some things find their way home."`,
  quiet: (s, proof) => `Sam slips a folder into Harlan Prescott's hands in the front row. He reads it, goes purple, and stands: "This wedding is over." Nobody knows Sam's part in it except Margaret, who smiles, and Grant, whose eyes find Sam's across the aisle. In the chaos, Lila's pearl comb falls to the grass; Sam picks it up and keeps it.`,
  fizzle: () => `Sam tries to hand Harlan Prescott the proof, but there's nothing in it he cares about; he waves Sam off and the vows go on. Sam slips away, and finds that it doesn't hurt the way it used to. Miss Dot returns the pearl comb at the car: "She left it on the vanity, honey."`,
  free: () => `Sam holds their peace and walks out of the oak grove while the vows go on behind them, lighter with every step. They don't need to watch it fall apart; they already won by surviving it. Miss Dot catches Sam at the car with the pearl comb: "She left it on the vanity, honey. It's yours."`,
};

export function buildFinal(story, state, choice, verdict) {
  const p = state.player;
  const proofText = verdict.proof.map((id) => story.CLUES[id].t.toLowerCase()).join(", ") || "what little Sam has";
  const love = verdict.partner
    ? `Afterward, ${story.FULL_NAMES[verdict.partner]} finds Sam on the river dock at sunset. ${state.kisses.some((k) => k.who === verdict.partner) ? "This time the kiss is a promise." : "Their first real kiss, finally, with nothing to interrupt it."} Fade out on the two of them, the river glowing behind them.`
    : `Sam drives away alone down the avenue of oaks, windows down, and for the first time in a year, it feels like the beginning of something.`;
  return `THE PLAYER CHARACTER: ${fullName(p)} (the bible's "Sam Avery"), ${p.pron} pronouns, called ${p.first}.

STORY SO FAR: ${state.summary}
FACTS LEDGER:
${state.facts.map((f) => `- ${f}`).join("\n")}
PROOF FOUND: ${state.clues.map((id) => story.CLUES[id].t).join("; ") || "none"}

THE FINAL SCENE. At "speak now or forever hold your peace", ${p.first} chose to ${choice === "expose" ? "stand up and speak" : choice === "quiet" ? "hand Lila's father the proof" : "hold their peace and walk away"}.
Write the ending, 250 to 350 words, second person, PG-13, following this outcome exactly:
${personalize(PAYBACK[verdict.payback](state, proofText), p)}
${personalize(love, p)}
Reply with the prose only. No JSON, no headings.`;
}

export function banner(story, verdict) {
  const mono = { triumph: "Revenge served", quiet: "A graceful victory", free: "Walked away free", backfire: "It backfired", fizzle: "Held your peace" }[verdict.payback];
  const t = verdict.partner ? `And you didn't leave alone: ${story.FULL_NAMES[verdict.partner]}.` : verdict.won ? "On your own terms." : "Bruised, but unbroken.";
  return { mono, title: t };
}

export function endingMedia(story, verdict) {
  const e = verdict.partner ? story.ENDING_SCENES.partner : verdict.won ? story.ENDING_SCENES.alone_win : story.ENDING_SCENES.alone_loss;
  const look = verdict.partner ? story.CAST[verdict.partner].look : "";
  return { prompt: e.prompt.replace("{who}", look), cast: verdict.partner ? [verdict.partner] : [], motion: e.motion };
}

// ----- Demo mode (no API key yet) -----

export function mockTurn(story, state, action) {
  const { turn, mustEnd } = pacing(story, state);
  const avail = available(story, state);
  const who = story.LOVERS[turn % 2];
  const kiss = kissAllowed(story, state);
  const [h, m] = state.time.replace(/^Day \d, /, "").split(/[: ]/);
  const mins = (parseInt(h, 10) % 12) * 60 + parseInt(m, 10) + 60 + (state.time.endsWith("PM") ? 720 : 0);
  const nh = Math.floor(mins / 60) % 24, nm = mins % 60;
  const time = `${state.time.slice(0, 7)}${((nh + 11) % 12) + 1}:${String(nm).padStart(2, "0")} ${nh >= 12 ? "PM" : "AM"}`;
  return {
    scene: `[Demo narrator: add ANTHROPIC_API_KEY in Vercel to hear the real one.]\n\nYou decide to ${action.replace(/^I /i, "").replace(/\.$/, "").replace(/^./, (c) => c.toLowerCase())}. Magnolia heavy in the air. ${story.FULL_NAMES[who]} catches your eye across the veranda and holds it a moment too long.${kiss ? `\n\nThis time, nobody interrupts. ${story.NAMES[kiss]} kisses you.` : ""}`,
    choices: [`Find ${story.NAMES[who]} on the dock`, "Search Lila's planning binder", "Toast the happy couple, sweetly"],
    time: TIME_RE.test(time) ? time : state.time,
    clues: turn % 2 === 0 && avail.length ? [avail[0]] : [],
    heart: { [who]: 2 },
    edge: 0,
    kiss: kiss || "",
    facts: [`Demo fact from turn ${turn}.`],
    summary: state.summary,
    media: mustEnd ? { type: "image", shot: "", prompt: "PLAYER stands under the oaks at dusk.", cast: [] } : turn % 2 ? { type: "image", shot: "dock" } : { type: "image", shot: "", prompt: "PLAYER laughs on a veranda at golden hour beside a rugged bearded man in a chambray shirt.", cast: ["cole"] },
    safety: false,
  };
}
