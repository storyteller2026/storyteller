// THE LAST ISLAND — authored canon. Server-only: it holds who is loyal and how the game ends.
// A survival elimination story: the reader's choices decide who is eliminated, so every run differs.

export const id = "lastisland";
export const kind = "survival";

export const manifest = {
  id,
  kind,
  title: "The Last Island",
  kicker: "An interactive survival story",
  logline: "Ten strangers signed up for a reality show. On the first night the crew vanished. The game didn't stop.",
  facts: [
    ["Where", "Cayo Ceniza, a volcanic island in the Caribbean. No crew, no boats, no signal."],
    ["You", "Contestant #10 on season 4 of MAROONED. You'll create your own character next."],
    ["The rule", "Every dusk, someone's lantern goes dark. Your choices decide whose."],
    ["Length", "Five episodes. You'll always reach the final two."],
  ],
  content: "This story includes abductions, peril and betrayal, without graphic violence.",
  room: "Contestant #10",
  employer: "MAROONED, season 4",
  defaultName: "Sam Avery",
  labels: {
    creatorKicker: "MAROONED · Casting",
    register: "Contestant card",
    outfit: "What you wore onto the island",
    outfitHint: "Faded tank top, board shorts, reef sandals",
    checkIn: "Join the cast",
    clues: "What you've noticed",
    cluesEmpty: "Nothing yet. Watch what people do when they think no one is looking.",
    people: "The castaways",
    working: "The surf rolls in…",
    resume: "Continue your season",
    nameTaken: "That name belongs to another castaway. Choose another so the story stays clear.",
    question: "Who stepped off the boat?",
    lede: "Create the castaway you'll play. The illustrator draws you from this, so you'll see yourself on the island.",
    endWin: "The last survivor",
    endLose: "Eliminated",
  },
};

export const BIBLE = `SETTING: Cayo Ceniza ("Ash Key"), a small volcanic island in the Caribbean, about 40 miles from the nearest inhabited land. Jungle-covered ridge in the middle, white-sand beach on the south shore, black lava rock on the north. Present day, early June: hot days, sudden storms. There is never cell signal on the island.
THE SHOW: MAROONED, a reality survival competition cancelled two years ago after a contestant was badly injured, now "rebooted" for season 4. Ten contestants were brought by boat on Day 1 at dawn. The host, Jax Rivers, greets them on the beach.
PLACES: Driftwood Camp on the south beach (palm-frond shelter, fire pit, water jugs). The Council Fire on a bluff above camp: a ring of black stones around a fire pit and ten bamboo poles, each topped with a glass lantern bearing a contestant's name; when someone is eliminated, their lantern goes dark. The Confessional, a small bamboo hut with a fixed camera. Crew Camp in the jungle 10 minutes inland (production tents, generator, equipment cases). The Ridge with the radio mast. The Lagoon on the east side (calm water, good fishing). The old white lighthouse on the north point. Hidden on the far west side: a WWII concrete bunker (players never find it before the ending).
THE PLAYER: Sam Avery, contestant #10, who applied on a whim and got the call a week ago. Sam knows nobody here.

THE TRUTH (secret until the ending): The show's creator, Gideon Hale, disgraced when MAROONED was cancelled, is running a real, unscripted season streamed live to paying subscribers on a private site. Hidden cameras cover the island. His small team, "the tide crew", wears black wetsuits and dive masks and moves at night by black motorboat. Jax Rivers was hired for one day and left on the supply boat on the first night, believing it was a normal shoot. Eliminated contestants are not killed: they are taken quietly (a sedative dart, a hand over the mouth, a hood) and held, unharmed, in the WWII bunker on the far side of the island. Gideon's recorded voice speaks over hidden speakers at the Council Fire: "Ten came to Cayo Ceniza. Only one leaves." A trawler rescue is scheduled for Day 5 at dawn: Gideon's twisted prize for the last one standing.

HOW ELIMINATIONS LOOK: never on screen. The group votes at the Council Fire or someone is alone at the wrong moment; later their lantern is dark and what is left behind is small and eerie (a mic pack with a cut wire in the wet sand, a single sandal, a half-finished sentence scratched in the shelter post). Fear rises each time. No blood, no bodies.

THE CASTAWAYS (all fictional):
- Kai Mahoe, 34, fisherman from Hilo. Calm, quiet, physically strongest. Feeds everyone. Loyal: he keeps his word even when it costs him.
- Dev Raman, 28, startup founder. Charming, quick, always has a plan. Talks about "alliances" from minute one. Betrayer: says what people want to hear and quietly looks after himself.
- Marisol Vega, 46, ER nurse from Phoenix, mother of two. Blunt, practical, takes charge of injuries. Loyal: she helps anyone hurt, even people who voted against her.
- Brooke Hadley, 24, lifestyle influencer. Everyone underestimates her; she was a state junior lifeguard champion. Loyal, and braver than she looks.
- Hank Doyle, 63, retired Marine gunnery sergeant. Gruff, stubborn, distrusts "phone people". Loyal: his word is everything to him.
- Tess Ward, 36, professional poker player. Watches everyone, says little, never shows her hand. Betrayer: she plays people.
- Jonah Price, 19, college freshman and basketball walk-on. Youngest, scared, tries to be useful. Loyal and painfully honest.
- Celeste Moreau, 54, former model turned life coach. Gracious, polished, plays to the hidden cameras. Betrayer: she will sacrifice anyone for the win and the audience.
- Rafi Delgado, 33, chef from Miami. Funny, warm, keeps morale up with jokes and cooking. Betrayer: behind the grin he hoards tools and plans to win alone.
- Jax Rivers, 45, the host. Appears only in the opening of Episode 1 and is gone by that night.

TELLS: each castaway has one moment that shows who they really are (see the AVAILABLE TELLS list). Show these moments concretely when they're earned. Loyal people's goodness and betrayers' self-interest should both be ambiguous enough to argue about until the tell is seen.

TONE: a tense survival thriller with humor in the early days and dread later. Heat, hunger, thirst, storms, distrust. Violence is implied, never graphic. No sexual content.`;

// One tell per castaway. Loyal people's tells show loyalty; betrayers' tells show self-interest.
export const CLUES = {
  T_kai: { t: "Kai gave away his water", d: "After the rationing, you saw Kai quietly pour half of his own share into Jonah's bottle and say nothing about it.", how: "watching camp at night or sharing a task with Kai" },
  T_dev: { t: "Dev's hidden stash", d: "Rolled inside Dev's spare shirt: four protein bars and a full water bottle, taken after everyone agreed to share everything.", how: "searching the shelter or Dev's bag, or following Dev" },
  T_marisol: { t: "Marisol treated her rival", d: "Marisol splinted the ankle of the person who had just voted against her, and stayed up all night keeping them cool.", how: "being near camp after a vote or an injury" },
  T_brooke: { t: "Brooke went back into the surf", d: "When someone was dragged out by the riptide, Brooke swam straight back in for them, twice, without being asked.", how: "a water challenge, fishing, or a storm on the beach" },
  T_hank: { t: "Hank kept his word", d: "Hank promised to cover your watch and did, through a storm, even though it cost him his only sleep.", how: "asking Hank for help or making a promise with him" },
  T_tess: { t: "Tess promised two people", d: "You overheard Tess promise her vote to two different people for the same Council, with the same words.", how: "eavesdropping, comparing notes with others, or pressing Tess" },
  T_jonah: { t: "Jonah told the truth", d: "Jonah admitted, unprompted, that he broke the last water jug and hid it, even though nobody would ever have known.", how: "talking with Jonah alone or earning his trust" },
  T_celeste: { t: "Celeste talks to the camera", d: "At night you saw Celeste whispering to a hidden camera, naming who she plans to sacrifice next and smiling.", how: "being awake at night, or finding the hidden cameras" },
  T_rafi: { t: "Rafi hid the flare gun", d: "Under the shelter floor, wrapped in Rafi's bandana: the only flare gun from the crew's emergency kit, which he swore he never found.", how: "searching camp, the crew's kit, or Rafi's things" },
};

// Who keeps faith at the very end (if the player hasn't broken their trust).
export const LOYAL = ["kai", "marisol", "brooke", "hank", "jonah"];

// The nine castaways the player competes with.
export const CASTAWAYS = ["kai", "dev", "marisol", "brooke", "hank", "tess", "jonah", "celeste", "rafi"];
export const TELL_OF = { kai: "T_kai", dev: "T_dev", marisol: "T_marisol", brooke: "T_brooke", hank: "T_hank", tess: "T_tess", jonah: "T_jonah", celeste: "T_celeste", rafi: "T_rafi" };

// Extra danger for a castaway in a given episode (index 0 = Episode 1), from the story's events.
export const BASE_RISK = {
  kai: [0, 0, 0, 0, 0],
  dev: [0, 0, 1, 0, 0],
  marisol: [0, 1, 0, 0, 0],
  brooke: [1, 0, 0, 0, 0],
  hank: [0, 1, 1, 0, 0],
  tess: [0, 0, 0, 1, 0],
  jonah: [1, 1, 0, 0, 0],
  celeste: [1, 0, 0, 0, 0],
  rafi: [0, 0, 0, 1, 0],
};

export const EPISODES = [
  { n: 1, title: "Night One", window: "Day 1, 7:00 AM to midnight", start: "Day 1, 7:05 AM", turns: 6, cut: 1, cliffShot: "council",
    goal: "Arrival, the cast, first impressions and first alliances. Jax runs a fun first challenge. The heat and the work begin. Toward evening Jax leaves for 'the crew boat' and doesn't come back; the Council Fire lights by itself and a recorded voice calls the first vote.",
    how: "the group's first vote at the Council Fire; the voted castaway is sent to sleep apart, by the lanterns",
    cliff: "At dawn {GONE}'s lantern is dark. All that's left where they slept is a microphone pack with its wire cut, lying in the wet sand. Over a hidden speaker, a calm voice: \"Ten came to Cayo Ceniza. Only one leaves.\" End there." },
  { n: 2, title: "No Signal", window: "Day 2, 6:00 AM to midnight", start: "Day 2, 6:10 AM",
    turns: 7, cut: 2, cliffShot: "camera_tree",
    goal: "Panic and practical survival. The group finds Crew Camp abandoned and the radio mast on the ridge sabotaged. Water and food are rationed. Arguments about whether this is part of the show. Alliances harden.",
    how: "one castaway is voted out at the Council Fire; another vanishes during a night watch",
    cliff: "{GONE} are gone, their lanterns dark. Walking back from the Council Fire, Sam notices a small black camera strapped to a palm trunk, half hidden by fronds. Its red light is on. As Sam steps closer, it slowly turns to follow them. End there." },
  { n: 3, title: "The Feed", window: "Day 3, 6:00 AM to midnight", start: "Day 3, 6:05 AM",
    turns: 7, cut: 2, cliffShot: "monitors",
    goal: "The group discovers the truth is worse: hidden cameras everywhere, and in a locked production tent, monitors showing a live stream with a viewer counter. Someone is watching and paying. Suspicion turns inward: is someone working with them?",
    how: "one castaway is voted out; another walks off alone after a fight and doesn't return",
    cliff: "{GONE} are gone. Back in the production tent, the monitors flicker to a single feed: Sam's own face, live, from a camera Sam can't see. Beneath it the viewer counter keeps climbing. End there." },
  { n: 4, title: "Riptide", window: "Day 4, 6:00 AM to midnight", start: "Day 4, 6:10 AM",
    turns: 7, cut: 2, cliffShot: "black_boat",
    goal: "An escape attempt on a lashed raft from the lagoon, a violent storm, the raft lost. Exhaustion and hunger. Trust is at its breaking point.",
    how: "one castaway is lost during the failed raft escape (pulled from the water by the tide crew); another is voted out in the storm",
    cliff: "{GONE} are gone. In the dark, from the shelter, Sam sees a black motorboat with no lights gliding across the lagoon. Three figures in black wetsuits and dive masks stand in it, and one sweeps a spotlight toward the beach. End there." },
  { n: 5, title: "The Last Lantern", window: "Day 5, midnight to dawn", start: "Day 5, 12:10 AM",
    turns: 6, cut: 1, cliffShot: "lighthouse",
    goal: "The last night. Three remain: Sam and two others. The voice announces that a boat comes at dawn to the lighthouse for one survivor. A desperate night crossing to the north point. Both remaining castaways must show who they really are.",
    how: "one of the last two castaways is taken on the way to the lighthouse",
    cliff: "{GONE} is gone. Only Sam and {FINALIST} reach the foot of the lighthouse as the sky greys. On the horizon, a trawler's light. The speaker crackles: \"One boat. One survivor.\" {FINALIST} grips Sam's arm and says, \"We get down to the dock together. Trust me.\" End on that moment; the player must now decide." },
];

export const PEOPLE = [
  ["Kai Mahoe, 34", "Fisherman from Hilo. Quiet, strong, feeds everyone."],
  ["Dev Raman, 28", "Startup founder. Charming, always has a plan."],
  ["Marisol Vega, 46", "ER nurse and mother of two. Blunt and practical."],
  ["Brooke Hadley, 24", "Influencer. Everyone underestimates her."],
  ["Hank Doyle, 63", "Retired Marine. Gruff, stubborn, old-school."],
  ["Tess Ward, 36", "Professional poker player. Watches everyone."],
  ["Jonah Price, 19", "College freshman. The youngest, and scared."],
  ["Celeste Moreau, 54", "Former model turned life coach. Gracious and polished."],
  ["Rafi Delgado, 33", "Chef from Miami. Funny, warm, keeps morale up."],
];
export const NAMES = { kai: "Kai", dev: "Dev", marisol: "Marisol", brooke: "Brooke", hank: "Hank", tess: "Tess", jonah: "Jonah", celeste: "Celeste", rafi: "Rafi" };
export const FULL_NAMES = { kai: "Kai Mahoe", dev: "Dev Raman", marisol: "Marisol Vega", brooke: "Brooke Hadley", hank: "Hank Doyle", tess: "Tess Ward", jonah: "Jonah Price", celeste: "Celeste Moreau", rafi: "Rafi Delgado" };
export const SUSPECTS = [];
export const RESERVED_NAMES = ["kai", "mahoe", "dev", "raman", "marisol", "vega", "brooke", "hadley", "hank", "doyle", "tess", "ward", "jonah", "price", "celeste", "moreau", "rafi", "rafael", "delgado", "jax", "rivers", "gideon", "hale"];

export const CAST = {
  kai: { name: "Kai Mahoe", look: "Hawaiian man in his 30s, broad-shouldered and powerful, long black hair tied back, sun-weathered face, faded red rash guard, board shorts, shark-tooth necklace" },
  dev: { name: "Dev Raman", look: "South Asian man in his late 20s, lean, sharp jaw, styled black hair, sunglasses pushed up on his head, white linen shirt open over a grey tank top" },
  marisol: { name: "Marisol Vega", look: "Latina woman in her 40s, sturdy, dark curly hair in a bun, reading glasses on a cord, navy scrub top and khaki cargo shorts" },
  brooke: { name: "Brooke Hadley", look: "white woman, 24, athletic, long sun-bleached blonde braid, freckles, pink swim top under an open denim shirt" },
  hank: { name: "Hank Doyle", look: "white man in his 60s, barrel-chested, grey buzz cut, thick grey mustache, faded anchor tattoo on his forearm, olive tank top" },
  tess: { name: "Tess Ward", look: "Black woman in her 30s, tall and slender, short natural hair, small gold hoop earrings, calm watchful eyes, black athletic top and cargo pants" },
  jonah: { name: "Jonah Price", look: "Black man, 19, tall and lanky, close-cropped hair, braces, oversized blue college basketball jersey" },
  celeste: { name: "Celeste Moreau", look: "white woman in her 50s, elegant, silver-blonde bob, sharp cheekbones, flowing white kaftan, wide straw hat" },
  rafi: { name: "Rafi Delgado", look: "Latino man in his 30s, stocky, shaved head, big easy grin, black bandana, tattooed forearms, grey T-shirt" },
  jax: { name: "Jax Rivers", look: "white man in his 40s, deep tan, gleaming smile, slicked-back hair, khaki safari shirt, the show's host" },
};

export const SHARED_SHOTS = {
  arrival: "A white-sand beach on a jungle-covered volcanic island at sunrise. A small production speedboat pulls away across turquoise water, leaving a white wake. Above the tideline stand ten tall bamboo poles in a row, each topped with an unlit glass lantern. No people.",
  shelter: "A rough beach shelter made of palm fronds and driftwood at dusk, with ten sleeping mats under it, plastic water jugs, and a smoky campfire in front. No people.",
  council: "The Council Fire at night: a ring of black volcanic stones around a burning fire pit on a bluff above the sea. Around it stand ten tall bamboo poles, each topped with a glowing glass lantern, except one lantern that is dark. No people.",
  mic_pack: "Close-up of a small black wireless microphone pack lying alone in wet sand at dawn, its thin wire cut cleanly, a wave just reaching it. No people.",
  crew_camp: "An abandoned TV production camp in the jungle at dawn: canvas tents with flaps blowing, folding chairs knocked over, a coffee pot on a cold camp stove, open empty equipment cases. No people.",
  radio_mast: "A tall metal radio mast on a jungle ridge under storm clouds, its cables cut and dangling, a smashed grey radio box lying at its base. No people.",
  camera_tree: "A small black security camera strapped to a palm trunk with black tape, half hidden by fronds, its red light glowing, rain on the lens. No people.",
  monitors: "Inside a dim canvas production tent, a bank of six glowing monitors shows live camera views of a beach camp and a jungle path. A red LIVE light glows above them. No people.",
  lagoon: "A calm turquoise lagoon ringed by black volcanic rock and jungle. On the sand sits a crude raft of bamboo poles lashed to empty plastic water jugs. No people.",
  black_boat: "At night, a black motorboat with no lights idles on a dark lagoon. Three figures in black wetsuits and dive masks stand in it; one holds a bright spotlight.",
  lighthouse: "An old white stone lighthouse on a rocky northern point at dawn, its glass lamp room broken, waves crashing on black rocks below, a rusted iron stair spiralling up the side. No people.",
  bunker: "A concrete WWII bunker half swallowed by jungle vines, its heavy steel door slightly open, warm light spilling out from inside. No people.",
};

// Cliffhanger clips: filmed once from the shared picture with the same name, then replayed for every reader.
export const CLIPS = {
  council: "The lanterns' flames bend in the wind; then one more lantern flickers and goes dark; embers swirl up from the fire into the night sky.",
  camera_tree: "The camera slowly swivels on its strap to follow, its red light blinking; rain streaks across the lens; the palm fronds sway.",
  monitors: "The camera views flicker and cycle from one feed to the next; the red LIVE light pulses; the camera pushes slowly toward the screens.",
  black_boat: "The black boat glides slowly across the dark water; the spotlight sweeps toward the camera and flares; the masked figures turn their heads.",
  lighthouse: "Waves explode against the black rocks; the dawn sky brightens behind the lighthouse; far out on the horizon, a boat's light blinks.",
};

export const OPENING = {
  text: `The speedboat's engine cuts out, and for a moment the only sound is the surf.

Cayo Ceniza rises out of the water ahead of you: white sand, a wall of green jungle, a dark volcanic ridge with clouds snagged on top. Above the tideline stand ten bamboo poles, each topped with an unlit glass lantern. Yours has your name on it.

"Welcome," says Jax Rivers, hopping down into the knee-deep water with a grin made for television, "to season four of MAROONED!"

Nine strangers splash ashore around you. A broad, quiet man in a red rash guard carries two people's bags without being asked. A young guy in a basketball jersey looks like he might be sick. A woman in a white kaftan is already smiling at a camera you can't see.

"Ten of you. One island. Five days," Jax says. "Every dusk, someone's lantern goes dark. Last one standing wins half a million dollars."

Behind you, the boat is already pulling away.`,
  choices: ["Introduce yourself to the quiet man in red", "Help the scared kid in the jersey", "Size up the group from a distance"],
  summary: "Sam arrives on Cayo Ceniza for season 4 of MAROONED with nine strangers. The host, Jax Rivers, explains the lanterns: every dusk someone is eliminated. The boat leaves.",
  media: { type: "image", shot: "", cast: ["jax"], prompt: "PLAYER wades ashore onto a white-sand jungle island at sunrise beside a grinning tanned TV host in a khaki safari shirt, ten bamboo lantern poles standing above the tideline behind them." },
};

// Endings: the outcome of the final choice, depending on whether the finalist kept faith.
export const ENDINGS = {
  win_loyal: "Sam trusts {FINALIST}, and {FINALIST} keeps faith. On the slick dock stairs the tide crew's boat roars out of the dark; {FINALIST} shoves Sam toward the trawler's dinghy and turns to block the masked figures. \"Go. Tell everyone.\" {FINALIST} is taken. Sam is pulled aboard the trawler, the last survivor. Days later, coast guard teams storm the WWII bunker on the far side of Cayo Ceniza and find every eliminated castaway alive, and {FINALIST} with them. Gideon Hale, the show's disgraced creator, is arrested. End on Sam and {FINALIST} meeting again on the mainland dock.",
  lose_loyal: "Sam doesn't trust {FINALIST} and breaks away to take the dock alone. {FINALIST} was telling the truth. The speaker hisses: \"Betrayal was always the final test.\" Masked figures close in on Sam at the bottom of the stairs; a sting in the neck, darkness. Sam wakes on a cot in a concrete WWII bunker beside the other eliminated castaways, alive, watching on a monitor as {FINALIST} is pulled aboard the trawler alone. Eliminated. End on {FINALIST}'s face on the screen, looking back at the island.",
  win_betrayer: "Sam doesn't trust {FINALIST}, and is right: halfway down the stairs {FINALIST} lunges to shove Sam aside. Sam is ready, slips past and makes the dinghy first; {FINALIST} is swallowed by the tide crew's spotlight. Sam is pulled aboard the trawler, the last survivor. Days later the coast guard raids the WWII bunker and frees every eliminated castaway, {FINALIST} included, sheepish and silent. Gideon Hale, the show's disgraced creator, is arrested. End on Sam looking back at the island as the sun comes up.",
  lose_betrayer: "Sam trusts {FINALIST}. At the bottom of the stairs {FINALIST} smiles, says \"Nothing personal,\" and shoves Sam off the dock into the surf. By the time Sam claws back to the rocks, masked figures are waiting; a sting in the neck, darkness. Sam wakes in a concrete WWII bunker among the other eliminated castaways, alive, watching on a monitor as {FINALIST} waves to the cameras from the trawler. Eliminated. End on that wave.",
};

// The final picture of the player for each ending ({FINALIST} is filled in by the engine).
export const ENDING_SCENES = {
  win_loyal: { prompt: "PLAYER, soaked and exhausted, stands on the deck of a fishing trawler at sunrise looking back at a jungle island and its white lighthouse, wrapped in a grey blanket.", motion: "The trawler rocks on the swell; the island slides away behind PLAYER; PLAYER grips the rail and stares back at the shore as gulls wheel overhead." },
  win_betrayer: { prompt: "PLAYER, soaked and exhausted, stands on the deck of a fishing trawler at sunrise looking back at a jungle island and its white lighthouse, wrapped in a grey blanket.", motion: "The trawler rocks on the swell; the island slides away behind PLAYER; PLAYER lets out a long breath as the sun breaks over the water." },
  lose_loyal: { prompt: "PLAYER sits on a cot inside a dim concrete bunker lit by one bare bulb, staring at a small monitor that shows a fishing trawler at sea.", motion: "The bare bulb sways slightly; light from the monitor flickers across PLAYER's face; PLAYER slowly lowers their head." },
  lose_betrayer: { prompt: "PLAYER sits on a cot inside a dim concrete bunker lit by one bare bulb, staring at a small monitor that shows a fishing trawler at sea.", motion: "The bare bulb sways slightly; light from the monitor flickers across PLAYER's face; PLAYER's jaw tightens as they watch." },
};
export const ENDING_SHOTS = { win_loyal: "lighthouse", win_betrayer: "lighthouse", lose_loyal: "bunker", lose_betrayer: "bunker" };
