// SOMETHING BORROWED — authored canon. Server-only.
// A revenge romance: the reader plans the wedding of the fiancé who jilted them and the best friend
// who stole him. Choices move two hearts and the reader's edge (ruthless or gracious); the proof they
// find and their last choice at the altar decide how the payback lands and who they leave with.

export const id = "borrowed";
export const kind = "romance";

export const manifest = {
  id,
  kind,
  title: "Something Borrowed",
  kicker: "An interactive revenge romance",
  logline: "A year ago they left you at the altar for your best friend. Now you've been hired to plan their wedding.",
  facts: [
    ["Where", "Ashby Hall, a historic estate outside Charleston, South Carolina"],
    ["You", "A woman and an event designer with something to prove. You'll create your own character next."],
    ["Clock", "Seven days until the wedding"],
    ["Length", "Five episodes. Your choices decide the payback and who you fall for."],
  ],
  content: "This story includes romance, kissing and betrayal (PG-13), with no explicit content.",
  room: "Wedding designer",
  employer: "Hired for the Whitmore wedding",
  defaultName: "Sam Avery",
  // The love interests are men, so the player character is a woman in this story.
  playerLock: { pron: "she/her", drawn: "woman" },
  playerNote: "In this story you play a woman. Both love interests are men.",
  labels: {
    creatorKicker: "Ashby Hall · The guest list",
    register: "Guest list",
    outfit: "What you wore to meet the bride",
    outfitHint: "Fitted emerald dress, gold hoops, nude heels",
    checkIn: "Arrive at Ashby Hall",
    clues: "Proof you've found",
    cluesEmpty: "Nothing yet. Everyone at this wedding is hiding something.",
    people: "The wedding party",
    working: "Champagne fizzes somewhere…",
    resume: "Continue the countdown",
    nameTaken: "That name belongs to someone in the wedding party. Choose another so the story stays clear.",
    question: "Who walks into Ashby Hall?",
    lede: "Create the character you'll play. The illustrator draws you from this, so you'll see yourself at the wedding.",
  },
};

export const BIBLE = `SETTING: Ashby Hall, an 1840s plantation-era estate turned wedding venue on the Ashley River outside Charleston, South Carolina. Live oaks draped in Spanish moss line the long drive. Main house with a ballroom, a sweeping double staircase and a wide veranda; a white garden gazebo; a small stone chapel among the oaks; a wooden dock on the river; Cole's boat workshop in the old carriage house. Present day, late May: heat, magnolias, afternoon thunderstorms. The wedding is Saturday, seven days away.
THE PLAYER: Sam Avery, an event designer. A year ago Sam was engaged to Grant Whitmore and co-owned Bluebell Events with their best friend since college, Lila Prescott. On the wedding day Grant never came to the altar. Within a month Lila had Grant and the company. Sam rebuilt alone and now runs a small studio. Margaret Whitmore, Grant's mother, hired Sam to design this wedding "because you are simply the best"; Grant and Lila couldn't refuse without looking petty. Sam said yes, smiling.

THE TRUTH (revealed only through the PROOF the player finds):
- Whitmore Holdings is quietly bankrupt. The wedding seals a bailout from Lila's father, Harlan Prescott, a Savannah shipping magnate. Grant is marrying money.
- Grant is still seeing a woman named Sienna in Charleston; texts from her keep lighting up his phone.
- After Sam was jilted, Lila forged Sam's signature on a transfer to take sole control of Bluebell Events.
- Why Grant really left Sam at the altar: the night before, Lila told him Sam was cheating, a lie she backed with doctored photos. Grant believed her.
- Margaret hired Sam on purpose. She knows about the bankruptcy and the bailout, despises the Prescotts, and wants the wedding stopped without her own fingerprints on it.
- Lila's "something borrowed" for the wedding is Sam's grandmother's antique pearl hair comb, which Sam lent Lila years ago and never got back.

THE LOVE INTERESTS (both fictional; let the player's choices decide):
- Cole Whitmore, 36, Grant's older brother. Navy veteran, now builds wooden boats in the old carriage house. Blunt, funny in a dry way, protective. He can't stand Grant and was the only Whitmore who called Sam after the jilting. Ruthlessness doesn't scare him; he enjoys watching Sam win.
- Julian Ashby, 38, owner of Ashby Hall, restoring it room by room after his late father nearly lost it. Reserved, observant, quietly romantic, a little guarded. He sees through Sam immediately. He admires Sam's talent and grace and is uneasy with cruelty.
THE PEOPLE YOU'RE UP AGAINST:
- Grant Whitmore, 33, the groom. Charming, weak, used to being forgiven. Not over Sam, and jealous whenever Sam is with someone better.
- Lila Prescott, 32, the bride. Sweet in public, calculating in private. Sees Sam as a threat.
OTHERS: Margaret Whitmore, 64, the mother of the groom, elegant and steely. Harlan Prescott, 66, Lila's father, loud and proud. Miss Dot (Dorothy Greene), 72, Ashby Hall's housekeeper for 40 years, who hears everything and likes Sam.

ROMANCE RULES (PG-13): build it slowly. Charged looks, banter, accidental touches, standing too close, almost-kisses that get interrupted (a door, a phone, Miss Dot, thunder, Grant). A real kiss happens only when the PACING note allows it, and it is tender or electric, never graphic. If things go further, fade to black and show the morning after (coffee on the veranda, a borrowed shirt, a knowing look from Miss Dot). No nudity, no explicit sex, nothing graphic.
JEALOUSY: whenever Grant sees Sam close to Cole or Julian, show his jealousy: a clenched jaw, a too-loud toast, a cornered conversation.
PAYBACK: the satisfaction comes from Sam outsmarting and outshining them: flawless work, composure, finding the truth. Revenge is social and professional, never violent or illegal.

TONE: glossy, witty, emotional Southern romance with a revenge streak. Lush details: magnolias, linen, champagne, thunderstorms over the river.`;

// Proof the player can find. "key" proof is what makes exposing them work at the altar.
export const CLUES = {
  S_comb: { t: "Grandmother's pearl comb", d: "Lila's \"something borrowed\" is your grandmother's antique pearl hair comb, the one you lent her years ago and never got back.", how: "the opening tasting", key: false },
  S_company: { t: "The forged signature", d: "In Lila's planning binder: the Bluebell Events transfer papers. The signature giving Lila sole control is yours, except you never signed it.", how: "looking through Lila's things, the bridal suite or the planning binders" },
  S_texts: { t: "Messages from Sienna", d: "Grant's phone lit up again: \"Miss you already. Same room Thursday? — S\". He's still seeing someone in Charleston.", how: "getting near Grant's phone, the bar, or following Grant into town" },
  S_debt: { t: "Whitmore Holdings is broke", d: "A bank letter in Margaret's study: Whitmore Holdings is insolvent. Harlan Prescott's bailout is signed the day after the wedding.", how: "the study, Margaret's papers, or getting Harlan or Margaret talking" },
  S_altar: { t: "Why Grant really left", d: "Grant admits it: the night before your wedding, Lila showed him photos of you with another man. They were fake. He believed her anyway.", how: "the storm night, when Grant corners Sam", key: true },
  S_margaret: { t: "Margaret's plan", d: "Margaret hired you on purpose. She knows about the bailout, despises the Prescotts, and wants the wedding stopped without her name on it.", how: "the rehearsal night", key: false },
};
export const KEY_PROOF = ["S_company", "S_texts", "S_debt", "S_altar"];
export const LOVERS = ["cole", "julian"];

export const EPISODES = [
  { n: 1, title: "The Commission", window: "Day 1 (Sunday), 10:00 AM to 10:00 PM", start: "Day 1, 10:05 AM", turns: 6,
    pool: ["S_company"], cliffClue: "S_comb", cliffShot: "pearl_comb",
    goal: "Sam arrives at Ashby Hall. A brutally polite first meeting with Grant and Lila. Meet Margaret, Miss Dot, Cole (fixing the dock, sawdust and a grin) and Julian (who knows exactly who Sam is). Establish the wedding, the week, the stakes and Sam's composure.",
    cliff: "At the evening cake tasting, Lila lifts her hair to show the wedding party her \"something borrowed\": Sam's grandmother's antique pearl comb. \"Isn't it perfect?\" she says, looking right at Sam. End there." },
  { n: 2, title: "Tastings and Lies", window: "Days 2 and 3 (Monday and Tuesday)", start: "Day 2, 9:10 AM", turns: 7,
    pool: ["S_company", "S_texts", "S_debt"],
    cliffShot: "phone_text",
    goal: "Vendors, fittings, the florist, a boat ride or a dinner in town. Grant keeps finding reasons to be alone with Sam. Sparks with Cole and Julian. Sam starts noticing cracks in the perfect couple.",
    cliff: "Late at night on the veranda, Grant finds Sam alone. \"I made a mistake,\" he says quietly, and reaches for Sam's hand. Behind him, through the window, Lila is watching. End there." },
  { n: 3, title: "Storm Season", window: "Day 4 (Wednesday), afternoon to night", start: "Day 4, 2:15 PM", turns: 7,
    pool: ["S_company", "S_texts", "S_debt"], cliffClue: "S_altar", cliffShot: "storm_veranda",
    goal: "A violent summer storm knocks out the power and traps everyone at Ashby Hall overnight. Candlelight, close quarters, confessions. The romance turns real.",
    cliff: "Grant corners Sam in the candlelit hallway and finally says it: the night before their wedding, Lila showed him photos of Sam with another man. \"They looked so real.\" Sam realizes they were faked. End there." },
  { n: 4, title: "The Rehearsal", window: "Day 6 (Friday)", start: "Day 6, 11:00 AM", turns: 7,
    pool: ["S_company", "S_texts", "S_debt"], cliffClue: "S_margaret", cliffShot: "chapel_candles",
    goal: "The rehearsal and the rehearsal dinner. Grant's jealousy boils over at the sight of Sam with someone better. Lila pushes back. Sam decides what kind of payback they want.",
    cliff: "After the rehearsal dinner, Margaret finds Sam alone in the candlelit chapel. \"I didn't hire you for the flowers, dear. I hired you to stop this wedding.\" End there." },
  { n: 5, title: "Something Borrowed", window: "Day 7 (Saturday), the wedding day", start: "Day 7, 9:00 AM", turns: 6,
    pool: ["S_company", "S_texts", "S_debt"], cliffShot: "altar",
    goal: "The wedding day. Last-minute disasters only Sam can fix, a final private moment with the one Sam is falling for, Lila's last move. Everything builds to the ceremony.",
    cliff: "In the oak grove, two hundred guests rise as Lila walks down the aisle wearing Sam's grandmother's pearl comb. At the altar the officiant smiles: \"If anyone here knows a reason these two should not be joined, speak now, or forever hold your peace.\" Every head seems to turn toward Sam. End there; the player must now decide." },
];

export const PEOPLE = [
  ["Grant Whitmore, 33", "The groom. Your ex. Charming, weak, not over you."],
  ["Lila Prescott, 32", "The bride. Your former best friend and business partner."],
  ["Cole Whitmore, 36", "Grant's older brother. Navy veteran, builds wooden boats."],
  ["Julian Ashby, 38", "Owner of Ashby Hall. Reserved, sees right through you."],
  ["Margaret Whitmore, 64", "Grant's mother. Hired you. Elegant and steely."],
  ["Harlan Prescott, 66", "Lila's father. Savannah shipping money."],
  ["Miss Dot, 72", "Ashby Hall's housekeeper. Hears everything."],
];
export const BOARD = ["grant", "lila", "cole", "julian", "margaret", "harlan", "dot"];
export const NAMES = { grant: "Grant", lila: "Lila", cole: "Cole", julian: "Julian", margaret: "Margaret", harlan: "Harlan", dot: "Miss Dot" };
export const FULL_NAMES = { grant: "Grant Whitmore", lila: "Lila Prescott", cole: "Cole Whitmore", julian: "Julian Ashby", margaret: "Margaret Whitmore", harlan: "Harlan Prescott", dot: "Miss Dot" };
export const SUSPECTS = [];
export const RESERVED_NAMES = ["grant", "whitmore", "lila", "prescott", "cole", "julian", "ashby", "margaret", "harlan", "dot", "dorothy", "greene", "sienna"];

export const CAST = {
  grant: { name: "Grant Whitmore", look: "white man in his early 30s, golden-boy handsome, sandy hair swept back, perfect smile, navy blazer over a white open-collar shirt" },
  lila: { name: "Lila Prescott", look: "white woman in her early 30s, petite, glossy chestnut hair in soft waves, big doe eyes, pastel pink sundress, large diamond engagement ring" },
  cole: { name: "Cole Whitmore", look: "white man in his mid 30s, rugged, dark tousled hair, short dark beard, grey-green eyes, rolled-up chambray work shirt, strong forearms" },
  julian: { name: "Julian Ashby", look: "Black man in his late 30s, tall and composed, close-cropped hair, neat short beard, warm brown eyes, charcoal waistcoat over a crisp white shirt with sleeves rolled" },
  margaret: { name: "Margaret Whitmore", look: "white woman in her 60s, silver hair in a sleek chignon, pearl necklace, tailored ivory suit, sharp blue eyes" },
  harlan: { name: "Harlan Prescott", look: "heavyset white man in his 60s, ruddy face, thick white hair, blue seersucker suit, bow tie" },
  dot: { name: "Miss Dot", look: "Black woman in her 70s, small and sharp-eyed, grey curls, glasses on a beaded chain, floral apron over a navy dress" },
};

export const SHARED_SHOTS = {
  estate: "A grand white antebellum-style mansion with tall columns and a wide veranda at the end of a long avenue of live oaks draped in Spanish moss, golden afternoon light. No people.",
  ballroom: "An elegant ballroom being dressed for a wedding: crystal chandeliers, round tables with white linen, tall arrangements of white peonies and magnolias, afternoon light through tall windows. No people.",
  cake_tasting: "A candlelit table on a veranda at dusk set with six small tasting cakes on silver stands, champagne flutes and a handwritten menu card. No people.",
  pearl_comb: "Close-up of an antique pearl and gold hair comb resting on dark blue velvet beside a lit candle, the pearls glowing softly.",
  phone_text: "A smartphone lying face up on a white tablecloth at night, its screen glowing with a new message bubble and a heart emoji, a half-empty whiskey glass beside it. No people.",
  workshop: "A carriage-house boat workshop: a half-built wooden boat hull on sawhorses, curls of wood shavings, hand tools on a pegboard, warm light from an open barn door. No people.",
  dock: "A weathered wooden dock reaching into a wide calm river at sunset, Spanish moss hanging from oaks on the bank, the water glowing orange and pink. No people.",
  gazebo: "A white garden gazebo wound with climbing roses and string lights at twilight, surrounded by magnolia trees. No people.",
  storm_veranda: "A wide veranda of a white mansion at night during a summer thunderstorm, rain pouring off the roof, lightning over the river, candles flickering in hurricane lamps. No people.",
  study: "A wood-paneled study at night lit by a green desk lamp: an antique desk with open folders, a bank letter, a fountain pen and a crystal decanter. No people.",
  chapel_candles: "Inside a small stone chapel at night, dozens of white candles glowing along the aisle and on the altar, white flowers at the ends of the wooden pews. No people.",
  altar: "An outdoor wedding ceremony under giant live oaks: a white floral arch at the end of an aisle of white chairs lined with petals, Spanish moss overhead, soft morning light. No people.",
};

export const CLIPS = {
  pearl_comb: "The candle flame flickers and the pearls catch the light one by one; the camera pushes slowly in on the comb.",
  phone_text: "The phone screen lights up again with another message; the glass beside it trembles slightly; the camera drifts closer.",
  storm_veranda: "Rain sheets off the roof; lightning flashes over the river; the candles in the hurricane lamps gutter and flare.",
  chapel_candles: "The candle flames sway in a draft; the camera glides slowly down the aisle toward the glowing altar.",
  altar: "Petals drift down the aisle on a breeze; the Spanish moss sways overhead; the camera moves slowly toward the floral arch.",
};

export const OPENING = {
  text: `The live oaks close over the drive like a cathedral, and at the end of the tunnel Ashby Hall glows white in the Carolina sun.

You park, check your lipstick in the mirror, and tell yourself what you've been telling yourself for three weeks: it's just a job.

Then the front door opens and there they are on the veranda, arm in arm. Grant, still golden, still smiling the smile that used to be yours. Lila, in pink, a diamond on her hand the size of a sugar cube.

"Sam!" Lila says, a beat too brightly. "You came."

"Margaret insisted," Grant adds, and can't quite meet your eyes.

Behind them, a tall man in a charcoal waistcoat watches the three of you with open interest: Julian Ashby, who owns this place. Down by the river, someone stops hammering on the dock and straightens up to look too.

Seven days until the wedding. Seven days to make this the most beautiful wedding Charleston has ever seen.

Or something else entirely.`,
  choices: ["Smile and hug Lila like nothing happened", "Ignore them and introduce yourself to Julian", "Head down to see who's working on the dock"],
  summary: "Sam arrives at Ashby Hall to design the wedding of Grant Whitmore, who jilted Sam a year ago, and Lila Prescott, Sam's former best friend. Seven days to go.",
  media: { type: "image", shot: "", cast: ["grant", "lila"], prompt: "PLAYER stands at the foot of the veranda steps of a white columned mansion beneath Spanish moss, facing a golden-haired man in a navy blazer and a petite woman in a pink sundress who stand arm in arm above them." },
};

// Ending pictures: {who} is replaced with the partner's look.
export const ENDING_SCENES = {
  partner: { prompt: "PLAYER and {who} share a kiss at the end of a wooden dock at sunset, the river glowing orange behind them, Spanish moss hanging from the oaks.", motion: "The sunset glows on the water; Spanish moss sways in the breeze; PLAYER and their partner lean into each other as the camera slowly circles the dock." },
  alone_win: { prompt: "PLAYER drives a vintage convertible down an avenue of live oaks draped in Spanish moss, smiling, an antique pearl comb in their hand on the steering wheel.", motion: "The convertible glides down the oak avenue; dappled sunlight slides across PLAYER's smiling face; Spanish moss streams overhead." },
  alone_loss: { prompt: "PLAYER walks alone down an avenue of live oaks away from a white mansion at dusk, shoes in one hand, head held high.", motion: "PLAYER walks steadily away down the oak avenue; the evening light fades; music from the wedding drifts faintly behind them." },
};
export const ENDING_SHOTS = {};
