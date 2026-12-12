import { config } from "../lib/config.js";
import { handle, HttpError, readJson, requireBeta } from "../lib/http.js";
import { getStory } from "../lib/stories/index.js";
import { buildAccusation, buildSystem, judge, sanitizeState } from "../lib/engine.js";
import * as survival from "../lib/survival.js";
import { streamText } from "../lib/anthropic.js";
import { personalize } from "../lib/player.js";
import { ndjsonStream, sleep } from "../lib/stream.js";

export const POST = handle(async (request) => {
  requireBeta(request);
  const body = await readJson(request, 200_000);
  const story = getStory(body.story);
  if (!story) throw new HttpError("not_found", "That story doesn't exist.", 404);
  if (story.kind === "survival") return finalChoice(story, body, request);
  const state = sanitizeState(story, body.state);
  if (state.ep < story.EPISODES.length) throw new HttpError("too_early", "The sheriff hasn't arrived yet.", 400);

  const who = story.SUSPECTS.some((s) => s[0] === body.who) ? body.who : null;
  const evidence = [...new Set(Array.isArray(body.evidence) ? body.evidence : [])].filter((id) => state.clues.includes(id));
  if (!who || evidence.length !== 3) throw new HttpError("incomplete", "Choose a suspect and exactly three pieces of evidence you've found.", 400);

  const res = judge(story, who, evidence);
  return ndjsonStream(async (send) => {
    let scene;
    if (config.mockText()) {
      scene = `[Demo narrator]\n\n${personalize(story.ENDINGS[res], state.player)}`;
      for (let i = 0; i < scene.length; i += 24) { send({ t: "delta", s: scene.slice(i, i + 24) }); await sleep(10); }
    } else {
      scene = await streamText({
        system: buildSystem(story),
        user: buildAccusation(story, state, who, evidence, res),
        model: body.fast ? config.storyModelFast() : config.storyModel(),
        maxTokens: 1200,
        onText: (s) => send({ t: "delta", s }),
        signal: request.signal,
      });
    }
    const e = story.ENDING_SCENES?.[res];
    const ending = e ? { prompt: e.prompt, cast: e.cast || [], motion: e.motion } : null;
    send({ t: "done", result: { res, scene: personalize(scene.trim(), state.player), shot: story.ENDING_SHOTS[res], ending } });
  });
});

// Survival stories end with one choice about the last other survivor.
async function finalChoice(story, body, request) {
  const state = survival.sanitizeState(story, body.state);
  const finalist = state.ep === story.EPISODES.length ? survival.finalistOf(story, state) : null;
  if (!finalist) throw new HttpError("too_early", "The final choice comes when only two remain.", 400);
  const choice = body.choice === "trust" || body.choice === "act" ? body.choice : null;
  if (!choice) throw new HttpError("incomplete", "Choose whether to trust them.", 400);
  const { res } = survival.judgeFinal(story, state, choice);
  return ndjsonStream(async (send) => {
    let scene;
    if (config.mockText()) {
      scene = `[Demo narrator]\n\n${personalize(story.ENDINGS[res].replaceAll("{FINALIST}", story.FULL_NAMES[finalist]), state.player)}`;
      for (let i = 0; i < scene.length; i += 24) { send({ t: "delta", s: scene.slice(i, i + 24) }); await sleep(10); }
    } else {
      scene = await streamText({
        system: survival.buildSystem(story),
        user: survival.buildFinal(story, state, choice, res, finalist),
        model: body.fast ? config.storyModelFast() : config.storyModel(),
        maxTokens: 1200,
        onText: (s) => send({ t: "delta", s }),
        signal: request.signal,
      });
    }
    send({ t: "done", result: { res, win: res.startsWith("win"), finalist: story.FULL_NAMES[finalist], scene: personalize(scene.trim(), state.player), shot: story.ENDING_SHOTS[res], ending: survival.endingMedia(story, res, finalist) } });
  });
}
