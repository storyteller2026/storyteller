import { config } from "../lib/config.js";
import { handle, HttpError, readJson, requireBeta } from "../lib/http.js";
import { getStory } from "../lib/stories/index.js";
import * as mystery from "../lib/engine.js";
import * as survival from "../lib/survival.js";
import * as romance from "../lib/romance.js";
const ENGINES = { survival, romance };
import { parseJsonObject, streamText } from "../lib/anthropic.js";
import { CRISIS, CRISIS_MESSAGE, cleanText } from "../lib/safety.js";
import { ndjsonStream, sleep } from "../lib/stream.js";

export const POST = handle(async (request) => {
  requireBeta(request);
  const body = await readJson(request, 200_000);
  const story = getStory(body.story);
  if (!story) throw new HttpError("not_found", "That story doesn't exist.", 404);
  const action = cleanText(body.action, 280);
  if (!action) throw new HttpError("empty", "Choose an action or type what you do.", 400);
  const eng = ENGINES[story.kind] || mystery;
  const state = eng.sanitizeState(story, body.state);
  if (story.kind === "survival" && eng.pacing(story, state).ep.n === story.EPISODES.length && eng.finalistOf(story, state)) {
    throw new HttpError("final", "Only you and one other remain. Make your final choice.", 400);
  }
  if (eng.isOver && eng.isOver(story, state)) throw new HttpError("final", "It's time for your final choice.", 400);
  // Survival stories: the server decides who is eliminated before the narrator writes it.
  const cuts = story.kind === "survival" && eng.pacing(story, state).mustEnd ? eng.chooseCuts(story, state, action) : [];

  return ndjsonStream(async (send) => {
    // Real-world distress steps out of the story before the narrator is called.
    if (CRISIS.test(action)) {
      send({ t: "done", result: { safety: true, scene: CRISIS_MESSAGE } });
      return;
    }

    let raw;
    if (config.mockText()) {
      raw = JSON.stringify(eng.mockTurn(story, state, action, cuts));
      for (let i = 0; i < raw.length; i += 24) {
        send({ t: "delta", s: raw.slice(i, i + 24) });
        await sleep(15);
      }
    } else {
      raw = await streamText({
        system: eng.buildSystem(story),
        user: eng.buildUser(story, state, action, cuts),
        model: body.fast ? config.storyModelFast() : config.storyModel(),
        maxTokens: 2000,
        tool: eng.SCENE_TOOL,
        onText: (s) => send({ t: "delta", s }),
        signal: request.signal,
      });
    }

    const out = parseJsonObject(raw);
    const result = out && eng.finishTurn(story, state, out, action, cuts);
    if (!result) throw new HttpError("invalid_json", "The narrator's reply came back garbled. Try your move again.", 502);
    if (result.safety) {
      send({ t: "done", result: { safety: true, scene: CRISIS_MESSAGE } });
      return;
    }
    send({ t: "done", result });
  });
});
