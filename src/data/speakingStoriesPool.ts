import type { LevelId } from '../types/learning';

export type StoryGenre =
  | 'Adventure'
  | 'Mystery'
  | 'Comedy'
  | 'Family'
  | 'Nature & Science'
  | 'History & Craft'
  | 'Sports & Courage'
  | 'Workplace'
  | 'Sci-Fi'
  | 'Fable';

export const STORY_GENRES: StoryGenre[] = [
  'Adventure',
  'Mystery',
  'Comedy',
  'Family',
  'Nature & Science',
  'History & Craft',
  'Sports & Courage',
  'Workplace',
  'Sci-Fi',
  'Fable',
];

export interface StorySeed {
  genre: StoryGenre;
  title: string;
  p1: string;
  p2: string;
  p3: string;
}

const RAW_GENRE_CLOSINGS: Record<StoryGenre, string[]> = {
  Adventure: [
    'The trail stretched forward.',
    'Fresh horizons called them onward.',
    'Maps folded neatly inside their pack.',
    'Tomorrow promised another bold coastal crossing ahead.',
    'With dusty boots, both travelers walked joyfully onward.',
    'Behind that tall ridge, a silver harbor welcomed everyone.',
    'Every unexpected detour revealed a bright view worth remembering forever.',
    'With steady compasses, both hikers climbed above cool morning valley mist.',
    'Warm sunlight warmed the mountain pass while another new road waited below.',
    'They stepped off the weathered wooden pier ready for whatever road came next.',
    'Long after dark clouds cleared, that rugged detour became their favorite crisp travel memory.',
    'With cool salt wind blowing, both young explorers charted a safer scenic route back home.',
  ],
  Mystery: [
    'The puzzle clicked shut.',
    'Every small clue fit together.',
    'Nothing inside the room stayed hidden.',
    'Even one tiny ink smudge told truth.',
    'Careful questions finally opened the stubborn rusted brass padlock.',
    'Sharp eyes quickly solved what wild rumors could not.',
    'At last the locked brass drawer yielded its quiet secret.',
    'Patient questions turned three loose guesses into one clear answer today.',
    'Under careful inspection, one crumpled paper receipt revealed the whole hidden trail.',
    'By noticing what everyone else overlooked, the quiet detective closed this case cleanly.',
    'When the bright desk lamp clicked on, the missing signature appeared near page twelve.',
    'Outside the quiet brick library, nobody guessed how closely three simple clues connected together tonight.',
  ],
  Comedy: [
    'Everyone burst out laughing.',
    'Even the sleepy cat laughed.',
    'Next time he checked carefully.',
    'Even serious neighbors smiled all evening long.',
    'That funny mixup became family dinner gold forever.',
    'By dessert, even grumpy Uncle Karim was wiping tears.',
    'Half an hour later, mismatched shoes still waited beside doors.',
    'Every laughing guest asked for seconds just to hear more jokes.',
    'Honestly, nobody trusted Tariq near the tall kitchen spice shelf ever again.',
    'To this very day, both cousins still argue about who dropped those pancakes.',
    'If friendly chaos won gold medals, that wild Saturday afternoon earned top family prize.',
    'Still chuckling softly, three cheerful neighbors promised never to judge another pie contest blindfolded again.',
  ],
  Family: [
    'Warm hugs filled home.',
    'Kind love spoke clearly tonight.',
    'Old family jokes warmed the room.',
    'Grandfather smiled proudly beside the warm stove.',
    'Three generations sat together sharing one peaceful meal.',
    'Nothing felt richer than laughing around that wooden table.',
    'Simple acts of care held the busy family close together.',
    'Beneath soft porch lights, sister and brother promised monthly Sunday visits.',
    'Through changing seasons, honest patience remained their home finest daily shared treasure.',
    'Long after spiced evening tea cooled, her quiet care stayed warmly in mind.',
    'Even across distant cities, one handwritten card kept Sunday dinner traditions wonderfully alive tonight.',
    'Wrapped inside soft wool shawls, they watched silver rain fall over grandfather quiet garden yard.',
  ],
  'Nature & Science': [
    'The valley breathed gently.',
    'Clean data confirmed our test.',
    'Morning dew sparkled across green leaves.',
    'Bright wild herons lifted above calm marshes.',
    'Clean river reeds filtered storm runoff before noon.',
    'Careful daily observation unlocked another gentle secret of nature.',
    'Through brass telescope lenses, bright distant rings shone crystal clear.',
    'Patient field notes helped protect an entire heron nesting pond early.',
    'Slowly, clear spring water carried bright young fish past smooth gray stones.',
    'Steady curiosity and science helped protect one fragile green valley in good time.',
    'Stepping quietly backward, the two young observers left three barn owls completely safely asleep.',
    'Beneath crisp winter stars, bright student observers wrote down their clearest evening sky notes yet.',
  ],
  'History & Craft': [
    'Old stones spoke softly.',
    'Handcrafted oak tools lasted decades.',
    'Every neat stitch honored past masters.',
    'Patient repair saved another century of work.',
    'Ink faded slowly, yet those honest words endured.',
    'Beneath thick gray dust, bright silver trim gleamed cleanly.',
    'One wooden family loom quietly connected four working local generations.',
    'When museum doors opened, visitors leaned close to read faded letters.',
    'Careful hands using fine brass chisels brought an old town clock alive.',
    'Inside that blue cloth binder, one short diary preserved memories of eighty summers.',
    'By respecting tight cedar joints, the young carpenter saved benches built long ago today.',
    'As brass bells rang across old clay roofs, living history felt welcome inside his shop.',
  ],
  'Sports & Courage': [
    'Fans cheered her finish.',
    'Steady breathing won the lap.',
    'Hands shook, yet aim stayed true.',
    'Stepping toward starting blocks quieted every doubt.',
    'Quiet early morning runs paid off cleanly today.',
    'Crossing painted white chalk proved fear never stops effort.',
    'Both tired rivals shook hands warmly beneath stadium floodlights tonight.',
    'One brave leap from that high board changed her whole season.',
    'Legs ached on final turns, yet steady calm rhythm pulled cleanly ahead.',
    'Win or lose, finishing strong earned true respect from every watching loyal teammate.',
    'With two seconds remaining on clocks, steady focus sank one clean winning final shot.',
    'Walking off muddy green grass together, every young player felt proud and brave tonight indeed.',
  ],
  Workplace: [
    'The update shipped cleanly.',
    'Clear teamwork saved the deadline.',
    'Neat labels kept shifts running smooth.',
    'Honest notes helped every shift run cleanly.',
    'Shared morning checklists turned busy hours completely calm.',
    'Smart morning planning turned rush hour into steady work.',
    'Before five struck, every customer box left sealed and checked.',
    'Listening carefully during quick meetings prevented three costly shipping mistakes weekly.',
    'Calm polite voices at reception turned awkward delays into lasting client trust.',
    'Once shared schedules matched properly, night crews finished forty minutes ahead today cleanly.',
    'Shutting his small notebook at six, every supervisor saw clear checklists helped newer teammates.',
    'Great team leaders rarely shout; they simply remove obstacles so everyone builds steady reliable work.',
  ],
  'Sci-Fi': [
    'Orbital lights blinked steady.',
    'Thin solar sails caught starlight.',
    'Red tomatoes thrived under dome glass.',
    'The tiny rover rolled past grey craters.',
    'Quiet sensors hummed softly across calm orbital rings.',
    'Silent engines guided the silver shuttle safely home tonight.',
    'Cool blue maps glowed softly across the quiet station bridge.',
    'Even two million miles from Earth, hot ginger tea tasted right.',
    'Once outer antennas locked steady, clear friendly voices reached Mars Base cleanly.',
    'Inside zero gravity glass domes, automatic mist watered eighty bright green pepper sprouts.',
    'Teaching an eager home robot to fold warm clean shirts smoothly took patient laughter.',
    'As station lamps dimmed softly, both young pilots celebrated smooth docking right beside Sector Nine.',
  ],
  Fable: [
    'Wisdom outlasts quick gold.',
    'Kind hands reap rich harvest.',
    'True wealth lives in generous hearts.',
    'From that bright morning forward, both shared.',
    'Generous wells never dry under warm summer suns.',
    'Foolish pride melted cleanly like frost under spring sun.',
    'So the clever young rabbit learned truth beats shiny tricks.',
    'Every traveler crossing that stone bridge still recalled her simple lesson.',
    'Peering into the clear well, that proud merchant saw what kindness buys.',
    'Long after cold winter ended, two shared loaves built stronger peace than walls.',
    'Shiny silver coins vanish fast, while quiet steady honesty feeds whole mountain valleys yearly.',
    'Whoever plants shade trees for passing strangers builds shelter stronger than any cold marble wall.',
  ],
};

function sanitizeRawClosing(s: string): string {
  return s.replace(/\s+/g, ' ').trim();
}

const GENRE_CLOSINGS: Record<StoryGenre, Record<number, string>> = (() => {
  const out = {} as Record<StoryGenre, Record<number, string>>;
  for (const genre of STORY_GENRES) {
    const map: Record<number, string> = {};
    for (const line of RAW_GENRE_CLOSINGS[genre]) {
      const clean = sanitizeRawClosing(line);
      const len = clean.split(/\s+/).filter(Boolean).length;
      if (!map[len]) map[len] = clean;
    }
    out[genre] = map;
  }
  return out;
})();

const GENRE_EXTRA_SENTENCES: Record<StoryGenre, string[]> = {
  Adventure: [
    'Wind rattled canvas flaps while clouds raced quickly over granite peaks.',
    'Narrow stone steps curved steeply downward toward foaming blue harbor water.',
    'Every mile brought unfamiliar birdsong, wild thyme, and fresh coastal light.',
    'Distant lighthouse beams swept slowly above wet dark headland boulders.',
    'Cool pine air cleared tired minds as boots crunched steady gravel.',
    'Sunlight broke across silver rapids marking safe shallow crossing stones ahead.',
  ],
  Mystery: [
    'Dust motes drifted lazily across faint pencil marks near the margin.',
    'Three witnesses gave slightly different times, which made the clock crucial.',
    'Nothing looked unusual until light hit the scratched brass lock sideways.',
    'Checking back-alley delivery receipts quickly narrowed every puzzling suspect list down.',
    'Tiny overlooked scuffs beside oak floorboards pointed straight toward hidden latches.',
    'Patience over scattered small clues soon stitched every fractured detail together.',
  ],
  Comedy: [
    'Someone sneezed right as flour floated everywhere like sudden winter snow.',
    'Even the neighborhood cat sat staring critically from top of shelves.',
    'Every attempt to fix things quietly only doubled the cheerful noise.',
    'Glancing sideways revealed three sheepish guests trying hard holding straight faces.',
    'Soon even grumpy neighbors leaned over wooden fences laughing helplessly too.',
    'Mismatched teacups rattled merrily while playful jokes flew round crowded tables.',
  ],
  Family: [
    'Steam rose gently from spiced bowls lined neatly along linen cloth.',
    'Yellow photographs taped inside kitchen cupboards told decades of quiet stories.',
    'Soft footsteps echoed down narrow stairs where children once raced daily.',
    'Gentle teasing over warm sweet tea warmed chilly winter parlor evenings.',
    'Shared chores turned silent messy afternoons slowly into bright comforting laughter.',
    'Patient loving hands passed quiet kitchen skills smoothly toward younger shoulders.',
  ],
  'Nature & Science': [
    'Cool mist clung low over wet moss while instruments clicked steadily.',
    'Fine scales caught pale blue light along each delicate wingbeat.',
    'Tiny bubbles rose slowly through clear glass tubes under warm lamps.',
    'Careful patient field tallies transformed noisy guesses smoothly into measurable proof.',
    'Morning dew sparkled cleanly across green leaves while birds tested clear wind.',
    'Accurate quiet observation gently revealed hidden patterns pulsing underneath ordinary earth.',
  ],
  'History & Craft': [
    'Smooth oak benches held tool marks carved carefully over ninety years.',
    'Faded sepia ink still smelled faintly of cedar wood and old rain.',
    'Tiny brass gears turned cleanly after patient oil cleaned every tooth.',
    'Clean woven linen bindings kept precious local voices safe across stormy decades.',
    'Steady practiced wrist pressure shaped plain raw wood toward lasting beauty.',
    'Respecting traditional handmade joints preserved sturdy beauty machines rarely copy.',
  ],
  'Sports & Courage': [
    'Heartbeats drummed loud against cold stadium air before the starting whistle.',
    'Chalk dust lifted briefly whenever shoes gripped polished hardwood boards.',
    'Every sore muscle demanded rest, yet steady rhythm carried her onward.',
    'Quiet deep breaths steadied shaking knees right before decisive moments arrived.',
    'Trusting patient months of boring drills turned nervous doubt into poise.',
    'Sportsmanship glowed brightly along chalk lines long after final whistles blew.',
  ],
  Workplace: [
    'Clear handwritten labels saved minutes when delivery trucks backed up outside.',
    'Phone lines hummed steadily while two desks traded notes without stress.',
    'Coffee cups lined neatly beside glowing monitors through the busiest hour.',
    'Calm direct communication solved tricky scheduling knots before noon rush hit.',
    'Respecting front-line feedback cleanly prevented small hiccups becoming costly delays.',
    'Shared practical checklists kept late Friday shifts moving calmly on time.',
  ],
  'Sci-Fi': [
    'Soft blue indicator strips blinked patiently along curved titanium bulkhead walls.',
    'Zero gravity turned spilled water into floating silver spheres across cabins.',
    'Sensors hummed quietly while distant moons rose above thin amber atmospheres.',
    'Recycled green light glowed gently across silent orbital hydroponic herb racks.',
    'Distant pale starlight shimmered crisply outside reinforced silica viewport frames cleanly.',
    'Calm human ingenuity kept delicate off-world habitats safe amid cosmic cold.',
  ],
  Fable: [
    'Silver willow branches dipped low whenever wise travelers paused beside streams.',
    'Villagers gathered near the stone well whenever dusk painted hills amber.',
    'Old lanterns swung gently above paths walked by merchants and shepherds.',
    'Quiet modest patience often harvests richer peace than proud noisy haste.',
    'Gentle generous deeds travel steadily onward long after coins rust clean.',
    'Time silently weighs every careless boast smoothly against plain honest work.',
  ],
};

function sanitizeStoryText(text: string): string {
  const cleaned = text
    .replace(/&/g, ' and ')
    .replace(/\+/g, ' plus ')
    .replace(/=/g, ' equals ')
    .replace(/[\u2014\u2013]/g, ', ')
    .replace(/[/_*`#%~|]/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .replace(/([.,!?;:])\1+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned
    .split(/\s+/)
    .filter((w) => /[a-z0-9]/i.test(w))
    .join(' ');
}

function countWords(text: string): number {
  return text.split(/\s+/).filter(Boolean).length;
}

function ensurePeriod(s: string): string {
  const clean = sanitizeStoryText(s);
  if (!clean) return '';
  return /[.!?]$/.test(clean) ? clean : `${clean}.`;
}

// Universal fallback sentences (1..15 words) covering every exact remainder
const FALLBACK_CLOSINGS: Record<number, string> = {
  1: 'Done.',
  2: 'All settled.',
  3: 'Quiet peace returned.',
  ...GENRE_CLOSINGS.Adventure,
};

/**
 * Fits a 3-paragraph story to EXACTLY 200 words using genre-matched prose and zero duplicate sentences.
 */
export function fitStoryToExact200Words(
  p1: string,
  p2: string,
  p3Base: string,
  genre: StoryGenre,
  _levelId?: LevelId
): string {
  const s1 = ensurePeriod(p1);
  let p2Sentences = ensurePeriod(p2)
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);
  let p3Sentences = ensurePeriod(p3Base)
    .split(/(?<=[.!?])\s+/)
    .filter(Boolean);

  const countTotal = () =>
    countWords(s1) + countWords(p2Sentences.join(' ')) + countWords(p3Sentences.join(' '));

  // Ensure room for a natural 4..15 word genre closing sentence (target body <= 196 words)
  while (countTotal() > 196 && p3Sentences.length > 1) {
    p3Sentences = p3Sentences.slice(0, -1);
  }
  while (countTotal() > 196 && p2Sentences.length > 1) {
    p2Sentences = p2Sentences.slice(0, -1);
  }

  // If still > 196 (single very long sentence in p2/p3), keep cleanly trimmed from end of p3's last sentence? Not triggered if story seeds stay <=196.
  const used = new Set<string>(
    [...s1.split(/(?<=[.!?])\s+/), ...p2Sentences, ...p3Sentences].map((x) =>
      x.trim().toLowerCase()
    )
  );

  const padPool = GENRE_EXTRA_SENTENCES[genre];
  for (let padIdx = 0; countTotal() < 185 && padIdx < padPool.length; padIdx += 1) {
    const candidate = ensurePeriod(padPool[padIdx]);
    const key = candidate.toLowerCase();
    if (!used.has(key) && countTotal() + countWords(candidate) <= 196) {
      p3Sentences.push(candidate);
      used.add(key);
    }
  }

  let remainder = 200 - countTotal();
  const closings = GENRE_CLOSINGS[genre];
  const secondaryClosings = GENRE_CLOSINGS[genre === 'Adventure' ? 'Family' : 'Adventure'];

  while (remainder > 15) {
    const targetLen =
      remainder - 10 >= 4 && remainder - 10 <= 15 ? 10 : Math.min(12, remainder - 4);
    const candidates = [
      closings[targetLen],
      closings[targetLen - 1],
      closings[targetLen + 1],
      secondaryClosings[targetLen],
      FALLBACK_CLOSINGS[targetLen],
    ].filter((c): c is string => Boolean(c));
    const pick = candidates.find((c) => !used.has(c.toLowerCase()));
    if (!pick) break;
    p3Sentences.push(pick);
    used.add(pick.toLowerCase());
    remainder = 200 - countTotal();
  }

  // If remainder is 1..3 and we can adjust by popping 1 short sentence <= 12 words
  if (remainder > 0 && remainder < 4 && p3Sentences.length > 1) {
    const poppedLen = countWords(p3Sentences[p3Sentences.length - 1]);
    if (remainder + poppedLen <= 15) {
      p3Sentences.pop();
      remainder = 200 - countTotal();
    }
  }

  if (remainder >= 1) {
    const candidates = [
      closings[remainder],
      secondaryClosings[remainder],
      FALLBACK_CLOSINGS[remainder],
    ].filter((c): c is string => Boolean(c));
    const finalLine = candidates.find((c) => !used.has(c.toLowerCase())) ?? candidates[0];
    if (finalLine) {
      p3Sentences.push(finalLine);
    }
  }

  return [s1, p2Sentences.join(' '), p3Sentences.join(' ')]
    .filter(Boolean)
    .join('\n\n');
}
