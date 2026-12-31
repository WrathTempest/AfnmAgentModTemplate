// The crowd's own voice (Level 2, under the announcer). Two forms:
//  - idle chatter: passive speech bubbles that pop over spectators between the action,
//    a big pool so the crowd never repeats itself, some naming a real fighter ({fighter}).
//  - emotes: little RPG reaction glyphs (!, ?, sweat drop, heart...) that burst over the
//    crowd when something lands.
// This is casual, excited speech, so it uses contractions like real people. None of it is
// authoritative; the announcer carries the accurate play-by-play. Flavour, reused forever.
//
// Everything here works at ANY tournament, so it says nothing about festivals, six-year
// cycles or progenitors. A tournament that wants that colour declares its own lines on its
// step (`crowdChatter`), which are mixed into these pools; see FESTIVAL_CROWD_CHATTER for the
// set the progenitor festivals pass.

import type { TournamentCrowdChatter } from '../../types/event';

/** Passive chatter with no fighter reference. */
export const CROWD_CHATTER_GENERIC: string[] = [
  'Did you see that? Incredible!',
  'Get on with it already!',
  "My throat's raw from shouting.",
  'This bout has the whole stand on edge.',
  'I paid good stones for this seat.',
  'That last strike made me jump.',
  "The talent this year's something else.",
  'I can hardly bear to watch.',
  'Whoever wins this has earned it.',
  "My heart can't take this pace.",
  'Someone pour me another drink.',
  'That footwork! Did you catch it?',
  "I've never heard a crowd this loud.",
  'A clean bout, that one.',
  'The favourites are dropping fast.',
  'Worth every step of the journey here.',
  "Move over, I can't see a thing.",
  'They train years for a single day like this.',
  "The winner'll dine well tonight.",
  'I felt that hit from all the way up here.',
  "Keep your eyes open, this one's close.",
  "What a draw we've got this year.",
  "I'm hoarse already and it's barely midday.",
  'The qi coming off that platform, gods.',
  'Front row was worth every stone.',
  "Careful, you're spilling my wine.",
  "The heat up here's unbearable, and I wouldn't leave for anything.",
  "Half the upper city's in the good boxes today.",
  'You can feel the pressure from the cheap seats.',
  "That was a core realm technique or I'm a mortal.",
  'My cousin queued since dawn for these tickets.',
  'Whoever set these odds is a fool or a genius.',
  "Glad it's them down there and not me.",
  "I wouldn't last a single breath on that platform.",
  'The elders are watching close this year.',
  'Here we go. Here we go.',
  'This is the one I came to see.',
  'Did that just happen?',
  'I need to sit down after that.',
  'Overhyped, the lot of them.',
  'Wake me when someone actually bleeds.',
  "My money's already gone and I don't even care.",
  "Stop shoving, there's room for everyone.",
  "The banners haven't stopped waving all morning.",
  'A win like that buys a house in the lower city.',
  'Two of them left me speechless already.',
  "Someone lift the child, they can't see.",
  'I lost my voice last bout and found it again for this.',
  'The bookmakers are sweating today, I can tell.',
  'That barrier held against everything. Astonishing.',
  'Every seat in the house is full and then some.',
  'My hands hurt from clapping.',
  "The one in blue hasn't missed a step.",
  'I came for the food and stayed for the blood.',
  "Hush, hush, they're squaring up again.",
  'The heavens themselves are watching this one.',
  "I haven't blinked since the round began.",
  'Cheaper seats, better view, if you ask me.',
  "That technique's banned in three provinces, you know.",
  'My throat says stop but my heart says one more.',
  'The whole platform shook that time.',
  'Whoever loses this still walks away a legend.',
  "I bet against the field and I'm regretting it.",
  'Look at the qi haze hanging over the arena.',
  "My feet are gone but I'm not moving from this spot.",
  'That was too close. My nerves are shot.',
  'The sect banners are out in force today.',
  'Even the guards have stopped pretending to work.',
  'Somebody catch me if I faint.',
  'This is why we come. This exact moment.',
  "The drink seller's making a fortune off my nerves.",
  'Not a dry eye when the underdog fights like that.',
  "I'll remember this one on my deathbed.",
  'The pressure alone would flatten a mortal.',
  'Keep it down, I want to hear the bones.',
];

/** Passive chatter that names a live fighter ({fighter} is filled at spawn). */
export const CROWD_CHATTER_FIGHTER: string[] = [
  "I've got a thousand stones on {fighter}. Don't let me down.",
  "{fighter}'s the one to watch, mark me.",
  'Did you see {fighter} out there? Amazing!',
  'I hope {fighter} goes all the way.',
  'My cousin trained with {fighter}, you know.',
  '{fighter} looked shaky in that last exchange.',
  "No one's touching {fighter} today.",
  'I put my savings on {fighter}, gods keep me.',
  "{fighter}'s got us all in the palm of their hand.",
  'They say {fighter} came up from nothing.',
  "If {fighter} loses I'm rioting.",
  "{fighter}? Overrated. You'll see.",
  'Keep your eye on {fighter}.',
  "{fighter}'s got the look of a champion.",
  "I've followed {fighter} since the qualifiers.",
  "Put it all on {fighter}, that's my advice.",
  '{fighter} fights like a storm.',
  'I lost a fortune on {fighter} last year. Not again.',
  'Go on, {fighter}! Show them!',
  "{fighter}'s the pride of my whole village.",
  'Never bet against {fighter}.',
  'Something about {fighter} unsettles me.',
  "{fighter} hasn't even broken a sweat.",
  "That {fighter}'s a demon on the platform.",
  '{fighter}! {fighter}! Give us a show!',
  'My sister swears {fighter} bribed the draw.',
  "Cross {fighter} and you'll go home missing a limb.",
  "Come on {fighter}, breathe, you've got this.",
  '{fighter} moves like water down there.',
  'I could watch {fighter} fight all day.',
  '{fighter} got lucky, nothing more.',
  'Pray you never have to face {fighter}.',
  'We raised {fighter} on rice gruel and grit.',
  '{fighter} trains before dawn, every single day.',
  "Don't do this to my heart, {fighter}.",
  "{fighter}'s from my street, I swear it.",
  'If {fighter} takes it, drinks are on me.',
  "{fighter}'ll fold the moment it gets hard.",
  'Take them apart, {fighter}!',
  'I named my dog after {fighter}, you know.',
  "{fighter}'s got ice in their veins.",
  'They underestimated {fighter} and now look.',
  '{fighter} carries a whole sect on their back.',
  'I stood in the rain three hours to see {fighter}.',
  '{fighter} could win this in their sleep.',
  "Watch {fighter}'s left. Always the left.",
  'My whole wage is riding on {fighter}.',
  '{fighter} bowed to the crowd. What a showman.',
  "{fighter} scares me and I'm only watching.",
  "That's twice {fighter}'s cheated death today.",
  "{fighter}, finish it, my heart can't take more.",
  "{fighter} hasn't lost a bout in two years.",
  "Old {fighter}'s still got it, look at that.",
  "Young {fighter}'s going to embarrass the veterans.",
  '{fighter} came alone and will leave a legend.',
  "I'd follow {fighter} into the mountains.",
  '{fighter} makes it look far too easy.',
  "Don't blink or you'll miss {fighter}.",
  '{fighter} fights ugly, but {fighter} wins.',
  'They say {fighter} refused a noble house patron.',
  'Give {fighter} room, give {fighter} room!',
  "{fighter}'s got the whole lower city behind them.",
  "I've got three stones and every one's on {fighter}.",
  '{fighter} looked me in the eye once. Never forgot it.',
  'That flourish from {fighter} was pure arrogance. I loved it.',
  "{fighter}'s saving something, I can feel it.",
  "If {fighter} smiles, the other one's finished.",
  'My gran bet the farm on {fighter}. Truly.',
  "{fighter} doesn't know how to quit.",
  'The whole east stand chants for {fighter}.',
  "One day I'll tell my children I saw {fighter}.",
];

/** Short, loud reactions the crowd throws back when the announcer makes a big call. Used
 *  for the reactive bubbles that answer the caster, so the chatter matches the hype. */
export const CROWD_CHATTER_HYPE: string[] = [
  'YEEESSS!',
  'DID YOU SEE THAT?!',
  "It's INSANE!",
  "I can't take it!",
  "LET'S GO!",
  'What a MOVE!',
  'The whole place is on its feet!',
  'UNREAL!',
  'My heart! My HEART!',
  "That's what I'm TALKING about!",
  'AGAIN! AGAIN!',
  'History, right here!',
  "I'm on my FEET!",
  'No way! NO WAY!',
  "This crowd's ELECTRIC!",
  'GET IN!',
  "The roof's coming off!",
  'Tell me you saw that!',
  "I'll remember this forever!",
];

/** Idle chatter once the field is down to the last four. */
export const CROWD_CHATTER_SEMI: string[] = [
  'The semifinals! Only the best of the best left now.',
  "Four fighters, one crown. It's getting real.",
  'Down to the final four. My nerves are already shot.',
  'Whoever survives this goes to the final. Unbelievable.',
  'This is where legends are made, right here in the semis.',
  'Every one of these four could take the whole thing.',
  "I can't believe {fighter} made it this far.",
  'If {fighter} wins this, they are in the final!',
  'The semis are always the cruellest round. So close, so far.',
  'Two bouts from a champion. I can barely sit still.',
  'Four left, and not a weak one among them.',
  'Whoever loses here will regret it for years. So near.',
  'One of these four is about to have their heart broken.',
  'I have coin on {fighter} to reach the final. Hold on!',
  'The crowd has picked their favourites. Listen to them roar.',
  'Semifinals. Where the pretenders finally fall away.',
  'Four cultivators, and every one has a claim to the crown.',
  'This is the round that separates good from great.',
  'My heart cannot survive two more bouts like the last.',
  'The best four in the festival, and we get to watch.',
  '{fighter} against the field. I would not bet against them.',
  'Only the final left after this. Savour it.',
  'The tension in the semis could crack stone.',
  'Whoever makes the final earns their name forever.',
  'Four go in. Two come out. That is the semis.',
  'I have not sat down since the quarterfinals.',
  'This is elite company now. No easy bouts left.',
  'Semifinals, and the whole arena is holding its breath.',
];

/** Idle chatter once it is down to the last two. */
export const CROWD_CHATTER_FINAL: string[] = [
  'This is the FINAL! The two best in the whole festival!',
  'One of these two walks out a champion. The other, a story.',
  'Down to the last two. I can barely breathe.',
  'Whoever wins this earned every single step.',
  'The final! Everything comes down to this one bout.',
  '{fighter} in the final. Who saw that coming?',
  'Put it all on {fighter}. This is the one that matters.',
  'Two fighters, one crown, no second chances.',
  'They will talk about this final for a generation.',
  'Nobody sits for a final. On your feet, all of you!',
  'One more bout. One crown. My hands are shaking.',
  'Look at them both. Not a flicker of fear.',
  'I do not care who wins. I just want it to last.',
  'The last two standing out of the whole draw.',
  'This is the bout the whole city will be talking about.',
  '{fighter} one win from immortality. Come on!',
  'Whatever happens now goes down in the records forever.',
  'The final. Where reputations are made or shattered.',
  'Two champions in all but name. Only one keeps the title.',
  'I have goosebumps and it has not even started.',
  'A finalist loses and still leaves a legend. Imagine.',
  'Everything both of them trained for is this moment.',
  'The crown is on the line. You can taste it in the air.',
  'Whoever lifts that crown deserves every cheer.',
  'This is it. The whole year comes down to now.',
  'Two fighters, and the whole arena screaming for both.',
];

/** Idle chatter after a champion has been crowned (fills {champion}). */
export const CROWD_CHATTER_CHAMPION: string[] = [
  "{champion} is the champion! I'll never forget this day.",
  '{champion} won it all. What an absolute run.',
  'They will be singing about {champion} for years.',
  'I saw {champion} crowned with my own eyes. Worth every stone.',
  'Nobody can take this from {champion} now.',
  'From the first round to the crown, {champion} earned every bit of it.',
  "My throat is gone from screaming {champion}'s name.",
  'Did you back {champion}? Some lucky soul is rich tonight.',
  'I told you {champion} had it in them. I told everyone.',
  'A whole draw of them, and {champion} stands above the lot.',
  'They will put {champion} in the loremaster tales after this.',
  'What a way to win it. {champion} is the real thing.',
  'I will tell my grandchildren I watched {champion} take the crown.',
  'The sect leaders are on their feet for {champion}. Look at that.',
  'A champion the whole arena can be proud of. {champion}!',
  '{champion} earned that crown the hard way. Every round of it.',
  'History made today, and {champion} made it.',
  'They came for the crown and {champion} took it clean.',
  'Not a soul here will forget the name {champion}.',
  'That is what a champion looks like. Take a bow, {champion}.',
  '{champion} against the whole field, and {champion} took it.',
  'I lost my wager, but watching {champion} win was worth it.',
  'The crown could not have gone to a finer cultivator than {champion}.',
  'Doors will open across the city for {champion} after this.',
];

/** Passive chatter while a crafting round is the live one, with nobody named. */
export const CROWD_CHATTER_CRAFT_GENERIC: string[] = [
  'The whole sand smells of hot iron and crushed root.',
  'Smell that? Half the bench is running their qi too hot.',
  "I came for blood and I'm watching soup. I'm not leaving.",
  'The judges called for a harmony half this field has never trained in.',
  'That one keeps glancing at the judges between every pass.',
  'That one has been stirring the same pot since the bell.',
  'You can hear the cauldrons singing from up here.',
  'A craft this size takes years off your life, they say.',
  'The reagents alone cost more than my house.',
  'My eyes have been streaming since they opened the second jar.',
  'Watch the lids. You can tell everything from the lids.',
  'Three of them picked the same harmony. Somebody is going home.',
  "I've never seen a bench that quiet.",
  'The judges have been standing over that bench for ten minutes straight.',
  'One slip and the whole pot goes grey. Just like that.',
  'That flame has gone orange. Orange, in a contest.',
  'They train a decade for four hours at a cauldron.',
  'My hands sweat just watching them measure.',
  'The steam is coming off gold. Gold! Look at it!',
  'They have gone through three jars already and the round is barely half done.',
  'You can taste the qi in the air from the back row.',
  'That stir was too fast. Far too fast.',
  'Half the bench went for the safe harmony. Cowards.',
  'The one at the end has had their hands folded for a full minute.',
  'A perfect pill from that bench buys a mountain estate.',
  'Every apothecary in the city closed for the day to watch this.',
  'Stirring, stirring, stirring. Get on with it!',
  'Nobody breathe. That lid is about to come off.',
  "I've burned rice more times than I can count. This is not that.",
  'The fumes are turning the banners green.',
  'That colour means it took. That colour means it took!',
  'My master would weep to see work like this.',
  'The heat off that bench has driven the front two rows back a step.',
  'You want real work, you want that one at the far end.',
  'Two of them are shaking. You can see it from here.',
  'That pot has been off the boil for a minute and nobody has told them.',
  'The sand is soaked through with spilled qi. Mind your boots.',
];

/** Passive chatter during a crafting round that names a live competitor. */
export const CROWD_CHATTER_CRAFT_FIGHTER: string[] = [
  '{fighter} has the steadiest hands on that bench.',
  "Watch {fighter} work. That's a decade of practice right there.",
  '{fighter} picked the harmony nobody wanted. Bold.',
  "I've taken {fighter}'s pills for three years. Never a bad batch.",
  '{fighter} is running that flame far too hot.',
  'They say {fighter} learned at a sect that burned down forty years back.',
  'Put everything on {fighter}. Have you ever taken one of their pills?',
  "{fighter} hasn't looked up from the pot once.",
  'My apothecary buys everything {fighter} makes.',
  '{fighter} is going to crack that pot at this rate.',
  'The judges keep drifting back to {fighter}. That says something.',
  '{fighter} takes twice as long as anyone on that bench and wins anyway.',
  'I watched {fighter} lose a whole batch last year. Not today.',
  '{fighter} measures by eye. By EYE!',
  'Somebody stop {fighter} before they hurt themselves.',
  "{fighter} went after the judges' harmony and can't hold it.",
  "That's {fighter} finished already, with the round half gone!",
  '{fighter} has been making that pill since before I was born.',
  "My whole street chipped in for {fighter}'s reagents once.",
  '{fighter} has weighed nothing all round. Every measure by eye.',
];

/** Loud shouts the stands throw back at a crafting call. */
export const CROWD_CHATTER_CRAFT_HYPE: string[] = [
  'LOOK AT THAT COLOUR!',
  'It TOOK! It took!',
  'Look at the SHINE on it!',
  'Did you see the steam?!',
  "I've never seen work like it!",
  "The pot's SINGING!",
  'The judges are on their FEET!',
  "Nobody's beating THAT!",
  "That's going in the records!",
];

/**
 * The colour that belongs to a progenitor festival and nowhere else: the six-year wait, the
 * progenitors themselves, the festival as an occasion rather than a fixture. Passed as the
 * `crowdChatter` of every festival tournament step, and mixed into the pools above so the
 * stands at Shen Henda in a festival year sound like they are at a festival. A tournament that
 * runs every year declares its own set instead.
 */
export const FESTIVAL_CROWD_CHATTER: TournamentCrowdChatter = {
  generic: [
    "Best festival I've seen in years.",
    'Six years I waited for this festival.',
    "The festival food's robbery. I keep buying it anyway.",
    'A festival like this comes round once in an age.',
    "They'll be singing about this festival for years.",
  ],
  fighter: ['{fighter} owes me a win from last festival.'],
  hype: ['Best festival EVER!'],
  semi: [
    'Semifinal day. Some of us waited six years for this.',
    'The semifinal draw is brutal this festival.',
  ],
  final: [
    'I waited six years for a final like this.',
    'A final worthy of the progenitors themselves.',
    'The whole festival has led to these two. Feel it.',
    'Last bout of the festival, and the best of the lot.',
  ],
  champion: [
    'Six years until the next, and {champion} rules until then.',
    '{champion}, festival champion. Say it out loud, it sounds unreal.',
    'A worthy champion in {champion}. What a festival to remember.',
    'Champion of the whole festival, {champion}. Immortal now.',
    'Best festival in years, and the best fighter took it. {champion}!',
    'Say the name with me: {champion}, festival champion!',
  ],
};

/**
 * The colour that belongs to the yearly open bracket at the Shen Henda arena: every school on
 * one card, a fixture the city plans its year around, and the bookmakers who live off it.
 * Passed as the `crowdChatter` of the arena tournament step.
 */
export const ARENA_CROWD_CHATTER: TournamentCrowdChatter = {
  generic: [
    'Open bracket. Any school, any style, and that is why I come.',
    'A fist adept against a blade adept. Where else do you see that?',
    'The bookmakers have been camped outside since last week.',
    'Same month every year, and every year I lose money.',
    'No school rules today. Bring whatever you have.',
    'I plan my whole year around this one card.',
    'The Gian boxes are full again. They never miss this one.',
    'Half these fighters came in off the road for this.',
    'A blossom adept in the draw against a weapon adept. Beautiful.',
    'Every school in the empire is on that platform somewhere.',
    'I took the week off work for this. Worth it.',
    'The odds board changed three times while I queued.',
  ],
  fighter: [
    '{fighter} came all the way here for the open bracket.',
    'I have watched {fighter} at this arena every year running.',
    'The bookmakers cut {fighter} to even money this morning.',
  ],
  hype: ['THAT is the open bracket!', 'Any school, ANY school!'],
  semi: [
    'Four left out of the whole open field. Look at the schools still standing.',
    'The semis of the open bracket. Nothing decides this but skill.',
    'Every school had someone in this draw, and it comes down to these four.',
  ],
  final: [
    'The final of the open bracket. Two schools, one crown.',
    'Best card of the year and it ends right here.',
    'The whole city planned around this bout. Two fighters left.',
  ],
  champion: [
    '{champion} takes the open bracket. Beat every school to do it.',
    'Champion of the open field, {champion}. That is the one that counts.',
    '{champion} holds the arena for a whole year now.',
    'A year of bragging rights to {champion}, and every one of them earned.',
  ],
};

/**
 * The colour that belongs to the bench card run on the same sand, the same day, for the same
 * gate as the open bracket: benches raked out where the bouts go, the prize cauldron up on a
 * trestle by the judges, and an auction house taking bets on people who never throw a punch.
 *
 * Only the crafting pools are declared. Every round of this card is worked at a cauldron, so
 * the fighting pools would never be drawn from.
 */
export const ARENA_BENCH_CHATTER: TournamentCrowdChatter = {
  craftGeneric: [
    'They rake the blood out of this sand every other day of the year. Today it is benches.',
    'The prize cauldron is up on the trestle by the judges. Go and put your eyes on it.',
    'The auction house has odds chalked up on crafters. Odds. On crafters.',
    'Same arena, same month. This year my throat gets a rest.',
    'The heat off that floor has the air shimmering over the middle of it.',
    'They set the benches out in the same rings they mark for the bouts.',
    'Half the apothecaries in the city are up here with their notebooks open.',
    'That cauldron on the stand cost more than this entire row of seats.',
    'The judges walked the floor before the bell and put a hand on every pot.',
    'My eyes have been streaming since they lit the second row of benches.',
    'A bout is over in a breath. This lot make you wait all afternoon for it.',
    'The auction house pennants are up over the bench tables as well now.',
  ],
  craftFighter: [
    '{fighter} paid the same gate as the fighters and gets to keep their teeth.',
    '{fighter} came in off the road with their own cauldron strapped across their back.',
    'The auction house cut {fighter} to even money before the bell went.',
    '{fighter} has worked this card every year and gone home empty every year.',
    'My master has been trying to buy a pill off {fighter} since spring.',
    'Half this stand queued at dawn on the chance of watching {fighter} work.',
  ],
  hype: ['THAT is the open bench!', 'Any harmony, ANY harmony!'],
  champion: [
    '{champion} takes the bench card. That cauldron goes home on their back.',
    'Champion of the open bench, {champion}. Every apothecary in the city saw it.',
    '{champion} had a hand on the prize before the judges finished writing.',
    'A year of this city saying that name. {champion} earned every day of it.',
  ],
};

/** A shared pool plus one tournament's own additions. Story tournaments may replace the
 *  public pool entirely when the people in the stands belong to a specific group. */
export const withChatterExtras = (
  pool: string[],
  extras: string[] | undefined,
  replaceShared = false,
): string[] =>
  extras && extras.length > 0 ? (replaceShared ? extras : [...pool, ...extras]) : pool;

/** RPG reaction glyphs the crowd throws up when the action lands. */
export type CrowdEmote = 'surprise' | 'big' | 'question' | 'love' | 'star' | 'music' | 'sweat';

/** Weighted pool (hype reactions repeated so they dominate the burst). */
export const CROWD_EMOTE_POOL: CrowdEmote[] = [
  'surprise',
  'surprise',
  'surprise',
  'big',
  'big',
  'star',
  'star',
  'love',
  'music',
  'question',
  'sweat',
  'sweat',
];
