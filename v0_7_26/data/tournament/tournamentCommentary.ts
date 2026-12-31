// The announcer's commentary pools. Fixed, reusable, and parameterized: the bracket
// fills {winner}/{loser}/{player}/{opponent}/{stage}/{survivors} from the REAL result
// of each simulated match and the state at the end of each round, so the text is always
// accurate to what actually happened. A hype caster's voice, so it uses contractions.

/** How a decided match reads, from the winner's residual HP (and the champion flag). Each is
 *  a mini-story the announcer tells, not a bare result. */
export type MatchFlavor =
  | 'blowout'
  | 'dominant'
  | 'even'
  | 'close'
  | 'nailbiter'
  | 'champion'
  | 'playerWin'
  | 'playerLoss';

export const MATCH_COMMENTARY: Record<MatchFlavor, string[]> = {
  // Winner near untouched (>= 85% hp): a total rout.
  blowout: [
    '{winner} barely broke a sweat. {loser} landed almost nothing before the end, a statement plain and simple.',
    'That was not a fight, it was a lesson. {winner} walks off without a mark while {loser} is helped from the platform.',
    'Utter domination from {winner}. {loser} came with a plan, and it lasted about ten seconds.',
    '{winner} toyed with {loser}, and everyone saw it. Merciless, and a little cruel.',
    'One-sided from the first exchange. {winner} never once looked troubled, and {loser} will want to forget this one.',
    '{winner} made {loser} look like a beginner. Not a single answer all bout.',
  ],
  // Winner clearly ahead (65-85%): a controlled win.
  dominant: [
    '{winner} controlled that from first blow to last. {loser} had a moment or two, but never enough.',
    "A clear win for {winner}, though {loser} made them earn the finish. Never truly in doubt.",
    '{winner} took a couple of hits and shrugged them off. {loser} fought hard, but the gap was plain.',
    'Solid, professional work from {winner}. {loser} pushed, {winner} pushed back harder, and that was that.',
    '{winner} had the measure of {loser} throughout. A few tense beats, but the result never wobbled.',
  ],
  // A real contest (35-65%): traded blows.
  even: [
    'Now THAT was a contest! {winner} and {loser} traded blow for blow until {winner} finally edged in front.',
    'Toe to toe the whole way. {winner} found one more gear than {loser} when it counted. What a scrap!',
    'That could have gone either way twice over. {winner} kept their head, {loser} did not, by a whisker.',
    'Both of them left everything on the platform. {winner} takes it, but {loser} can walk away proud.',
    'A proper fight! {winner} and {loser} pushed each other to the edge, and {loser} blinked first.',
    '{loser} matched {winner} for most of it, then ran out of road at the worst moment.',
  ],
  // Winner scraped through (15-35%): hard-fought.
  close: [
    '{winner} scrapes through, bloodied and swaying. {loser} nearly had it, and they both know it.',
    'That was HARD. {winner} is barely standing, but standing is all that matters. {loser} is gutted.',
    '{winner} won it on fumes. One more exchange and {loser} takes the whole thing. Agonising.',
    'Down to the wire, and {winner} finds the finish with nothing left in the tank. {loser} will lie awake over this.',
    '{loser} had {winner} reeling, then let it slip. {winner} pounces, and it is over. Cruel margins.',
  ],
  // Winner survived by a thread (< 15%): a miracle.
  nailbiter: [
    'I cannot believe {winner} survived that! A heartbeat from defeat, and they steal it from {loser}. Unreal!',
    '{winner} should have lost three times over. {loser} did everything but finish it, and paid for the hesitation.',
    'A miracle from {winner}! All but beaten, flat on their back, and somehow the last blow was theirs. {loser} is inconsolable.',
    'The whole arena had it for {loser}, and {winner} refused to fall. That is the fight of the round!',
    '{winner} wins with the very last of their strength. Half a breath slower and {loser} advances. Heart-stopping!',
  ],
  // Winner is the protected top seed.
  champion: [
    'The favourite {winner} makes short work of {loser}. Poised, precise, never in any danger.',
    '{winner} rolls on exactly as expected. {loser} fought bravely, but you do not upset a fighter like that on will alone.',
    'No surprises. {winner} dismantles {loser} with the calm of someone who has done this a hundred times.',
    '{winner} handles {loser} with room to spare. The rest of the field is watching, and worrying.',
  ],
  // The player's own bout (fills {player} and {opponent}).
  playerWin: [
    '{player} beats {opponent}, and the stands come apart at the seams! Did you SEE that finish?!',
    '{player} out-thought and out-fought {opponent} down the stretch. The crowd is chanting their name!',
    '{opponent} gave everything and it was not enough. {player} advances, and the arena is ELECTRIC!',
    'What a performance from {player}! {opponent} never found the answer, and this crowd is losing its mind!',
  ],
  playerLoss: [
    '{opponent} edges out {player} at the very last. The run ends here, and you can feel the heartbreak in the stands.',
    '{player} left it all on the platform, but {opponent} had just a little more. A cruel way to bow out.',
    '{opponent} finds the finish and sends {player} home. So close, and yet.',
  ],
};

// End-of-round wrap-ups: the caster spiking the crowd between rounds. Chosen by the round's
// character (how convincingly the bouts were won), escalating with the stage. Fill {stage}
// (a hype name for who's left) and {survivors} (the raw count).

/** Many bouts went to the wire: a bloody, close round. */
export const ROUND_WRAP_BRUTAL: string[] = [
  'What a WAR that was! Bloodied and battered, {stage} crawl out the other side!',
  'Carnage on the platform! Only {stage} are still breathing, and they EARNED it!',
  "Nobody gave an inch out there! {stage} survive a round they'll tell their grandchildren about!",
  'That round had teeth! Down to {stage}, and every last one of them bled for it!',
];

/** Many bouts were blowouts: a dominant, clean round. */
export const ROUND_WRAP_DOMINANT: string[] = [
  "Statement made! {stage} advance and they're barely even winded!",
  'The contenders are FLEXING! {stage} punch through and made it look easy!',
  'No mercy, no doubt! {stage} march on without a scratch between them!',
  'That was a masterclass! {stage} cruise into the next round!',
];

/** A mixed round: the default hype. */
export const ROUND_WRAP_MIXED: string[] = [
  "And just like THAT, we're down to {stage}! This arena's SHAKING!",
  '{stage} remain! Can you feel that energy? This is what we came for!',
  'The bracket tightens! {stage} left, and it only gets hotter from here!',
  'On to the next! {stage} still in the hunt for the crown!',
];

/** The round that produces the final two. */
export const ROUND_FINALISTS: string[] = [
  "THIS IS IT! We've got our two finalists! One bout, one crown, everything on the line!",
  "Ladies and gentlemen, YOUR FINALISTS! Two left, and the whole arena's on its feet!",
  'Down to the final two! One of them walks out of here a LEGEND!',
];

/** Appended to a wrap-up when the player advanced (hype). */
export const ROUND_PLAYER_ADVANCED: string[] = [
  "And {player}'s STILL ALIVE! Did you all SEE that?!",
  "{player} punches through, and this crowd's LOSING it!",
  'Say it with me: {player} marches ON!',
  "And don't count out {player}, still standing, still swinging!",
];

/** Appended to a wrap-up when the player was knocked out. */
export const ROUND_PLAYER_OUT: string[] = [
  "But {player}'s run ends here. What a ride it was!",
  '{player} falls, and the whole arena groans as one.',
  'And there goes {player}! Head high, you gave us a show!',
];

/** The final resolved, player crowned (hype). */
export const CHAMPION_PLAYER: string[] = [
  "IT'S OVER! {player} takes the whole thing! YOUR CHAMPION!",
  '{player} stands ALONE! Champion of the festival! LISTEN to this crowd!',
];

/** The final resolved, someone else crowned (fills {winner}). */
export const CHAMPION_OTHER: string[] = [
  'YOUR CHAMPION, {winner}! What an absolute run to the top!',
  "It's DONE! {winner}'s crowned, and this arena will never forget it!",
];

// ---------------------------------------------------------------------------
// Crafting rounds. Same caster, same job: say what actually happened. A craft is
// decided on the margin between the two pieces rather than on residual health, so
// that is what the flavour is read off.
//
// The caster is a man in an arena, not a scoreboard. He talks about the judges,
// the bench, the colour coming off a pot and who is going home. The numbers that
// decide the round live on the board and in the bench dialog, where the player can
// read them; nothing here says a multiplier, a point total or a quality tier out
// loud.
// ---------------------------------------------------------------------------

/** How a decided crafting matchup reads, from the margin between the two pieces. */
export type CraftFlavor =
  | 'crushing'
  | 'clear'
  | 'close'
  | 'photo'
  | 'champion'
  | 'playerWin'
  | 'playerLoss';

export const CRAFT_COMMENTARY: Record<CraftFlavor, string[]> = {
  // The winner more than doubled the loser's score.
  crushing: [
    'Did you COUNT the stars coming off that cauldron?! {winner} put up a pill this arena will talk about for a year, and {loser} is only now bringing their own down off the fire!',
    '{loser} worked a clean pot for the whole round and it made no difference at all! {winner} had doubled them before the halfway bell!',
    "{winner}'s pill came out of that fire finished and sealed. {loser} has doused their flame and sat down on the sand.",
    'Look at what came out of that pot! {winner} through, and the judges spent longer over that one pill than over the rest of the round together!',
    'That is as one-sided as this sand gets! {winner} takes it at a walk, and {loser} will be asking for that round back all year!',
  ],
  // A comfortable win.
  clear: [
    '{winner} takes it clean! The judges called for that harmony this round, and {winner} is one of the few on this sand who can hold it for a full working.',
    '{loser} spent the entire round fighting their own cauldron. {winner} set their fire once and worked over the top of it.',
    'Comfortable for {winner}! {loser} had the reagents and the harmony for it, and their pot went grey on the third pass.',
    'A star behind from the moment their pot turned, and {loser} never got it back. {winner} goes through with room to spare.',
    '{winner} advances on the strength of the pill and nothing else. No luck in that one, and no favour from the judges either.',
  ],
  // Decided on a small margin.
  close: [
    'ONE STAR IN IT! {winner} edges through, and half this arena is on its feet arguing about the call!',
    '{loser} lost that on the last pass of the round. One stir wide, and the judges had everything they needed. Agonising!',
    'Both cauldrons came out clean and the judges had to split them by a single star! {winner} takes it!',
    'Cruel! {loser} is still standing over their own pot, and {winner} is already being walked towards the next bench!',
    '{winner} takes it by a star! You will watch this whole card and see nothing closer than that!',
  ],
  // Almost identical scores.
  photo: [
    'They counted that twice! Twice, in front of the whole arena, and it still comes down to {winner}!',
    'Nothing between them until the very last star went up. {winner} advances, and {loser} watched that star rise knowing exactly what it meant.',
    'The judges took an age over that one! Two pills of the same grade on the same afternoon, and the call goes to {winner}!',
    '{loser} has their face in their hands and who could blame them?! {winner} takes the closest round this arena has seen today!',
  ],
  // The protected top seed.
  champion: [
    'The favourite, again! {winner} set their flame at the bell and barely touched it after, and the pill came out exactly as it always does.',
    '{winner} works a cauldron the way the rest of us breathe. {loser} crafted a fine pill today and it bought them second place, the same as everyone else drawn against that bench.',
    'No surprises out of that pot! {winner} through, and the judges hardly had to pick it up to know.',
    '{loser} made the best pill of their life this round and finished behind the favourite. {winner} rolls on.',
  ],
  // The player's own bench (fills {player} and {opponent}).
  playerWin: [
    "Stars coming off {player}'s cauldron and this crowd is on its FEET! {opponent} is beaten!",
    'Did you SEE that pot come good at the end?! {player} takes it, and this arena knew three passes out!',
    '{opponent} put up a beautiful pill and it was still second best today! {player} advances!',
    'The judges call it for {player}! {opponent} is out, and nobody in this arena can hear themselves think!',
  ],
  playerLoss: [
    '{opponent} edges it by a single star. The run ends at the cauldron, and you can feel it right through the stands.',
    'Heartbreak for {player}! Everything went into that pot and it came up one star short!',
    'One star. One star between {player} and the next round, and {opponent} has it.',
    '{player} worked that pot to the last of the fire and it fell a star short. A cruel way to go out.',
  ],
};

/** Spoken as a crafting round opens: which harmony the judges have declared for. */
export const CRAFT_ROUND_BOARD: string[] = [
  'The judges have declared for {harmony}! The bench is laid out for it, right down to the reagents!',
  '{harmony} today, and half this bench has spent their lives in another discipline entirely. Watch the pots crack!',
  "{harmony} on the board! Chase it and fumble it, and you'll be scraping your pot out while the rest go through!",
  "They're asking for {harmony} this round, and I have watched masters break their pots trying to give it to them!",
  '{harmony} is on the board, and I can already see three of them staring at it like it bit them!',
];

/**
 * A strong bench.
 *
 * Every line here keeps {stage} after a comma or a preposition. It fills with a lowercase
 * phrase ("the final eight"), so a line that opened a sentence with it read as a typo.
 */
export const CRAFT_WRAP_MASTERFUL: string[] = [
  'Stars coming up off every cauldron on that sand! The judges have been grading high all afternoon and it has cost them their voices! Through to {stage}!',
  'Twenty years I have called this arena, and that is the finest field I have ever watched work a fire! Down to {stage}!',
  'A pill out of every single pot, and clean qi hanging over the whole arena! On to {stage}!',
  'The judges have been on their feet since the bell and they have hardly sat down between benches! Down to {stage}!',
];

/** A rough bench. */
export const CRAFT_WRAP_RUINED: string[] = [
  'Cauldrons cracking all over the sand! Down to {stage}, and every one of them earned it the hard way!',
  'Half that field is scraping burnt root out of their pots and the attendants are still putting fires out! Down to {stage}!',
  'Three pots split in front of me and one went up in smoke! Down to {stage}!',
  'Barely a star between the lot of them! On to {stage}, and it has to be better than what we just watched!',
];

/**
 * The round that leaves two benches standing. Kept apart from the fought version, which puts
 * a bout and a crown in the same breath.
 */
export const CRAFT_FINALISTS: string[] = [
  'THIS IS IT! Two cauldrons left on the whole sand, and the crown on the other side of them!',
  'Ladies and gentlemen, YOUR FINALISTS! Two fires, one crown, and the judges get the last word!',
  'Down to the final two! One of them walks out of here with a pill they will be asked about for years!',
];

/**
 * The player advanced, appended to a crafting wrap-up. A bench round has nobody swinging at
 * anybody, so the fought version of this reads as a different sport.
 */
export const CRAFT_PLAYER_ADVANCED: string[] = [
  'And {player} is through! They stood over that pot to the very last pass and it paid them for it!',
  '{player} keeps their cauldron and keeps their fire! Back at it next round, and this arena will be here for it!',
  "The judges spent longer over {player}'s pill than over anything else on that sand. Through to the next round!",
  'And {player} goes on! That pot took everything they put into it and never cracked once!',
];

/** The player was knocked out of a crafting round. */
export const CRAFT_PLAYER_OUT: string[] = [
  "But {player}'s fire goes out here. What a run it was!",
  '{player} came up a star short, and the whole arena groans as one.',
  'And there goes {player}, tools under one arm! Head high, we watched every pass of it!',
];

/** A mixed bench: the default. */
export const CRAFT_WRAP_MIXED: string[] = [
  'Flames out, pills in hand, and the judges have called it! On to {stage}!',
  'The last of the stars have gone up and the sand is clearing! Down to {stage}!',
  'The judges get harder to please from here, and every one of them knows it! On to {stage}!',
  'Cauldrons coming off the sand all across the field! Down to {stage}, and the benches are thinning out!',
];

/**
 * The card changes discipline. Spoken at the end of a round when the next one is
 * contested differently, so the announcer is always ahead of the player.
 */
export const FORMAT_TO_CRAFTING: string[] = [
  "They've shown us their steel. Now get them a cauldron each and let's see the other half of it!",
  'Steel is done! Clear the sand and bring out the benches, because this next one is settled at the fire!',
  'Weapons on the rack, all of you! The next one is won at the pot!',
  'Attendants are wheeling the benches out already. Reagents on the boards, flames lit, and we go again!',
];

export const FORMAT_TO_COMBAT: string[] = [
  'Pots away, lids stacked! The next one is settled on the platform, and I want to HEAR you for it!',
  'Douse those flames! Rake the sand and get the platform back up, because the next one is fought!',
  'They put their pills in front of the judges. Now they put themselves on the platform!',
  'Benches off the sand! The platform is back, and so is the blood!',
];
