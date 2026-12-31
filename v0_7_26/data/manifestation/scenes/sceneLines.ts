import { tr } from '../../../util/translation';
import type { Translatable } from '../../../types/translatable';
import type {
  ManifestationAspect,
  ManifestationSceneKind,
} from '../../../types/breakthrough';

/**
 * Authored multi-step scenes. Each scene kind has several complete story
 * variants; a story is an ordered chain of beats that reads as one continuous
 * event when played top to bottom. Each beat carries a `success` line that
 * continues the chain and a `fail` line that ends it early if that beat is
 * fumbled. Each story also declares the aspect its climax awards, so a single
 * kind (notably `encounter`) can hold stories that reward different aspects.
 *
 * The voice matches the existing manifestation actions: terse third-person past
 * tense, concrete and sensory. At runtime one story variant is chosen, then its
 * beats play one per diary entry; build-up beats usually continue, and the final
 * beat is the real success/failure climax.
 */

type Vars = Record<string, Translatable | number>;
const CTX = 'manifestation-log';

export interface SceneBeat {
  /** Continues the chain to the next beat. */
  success: Translatable;
  /** Ends the chain early when this beat is failed. */
  fail: Translatable;
}

/** One complete story: the aspect it advances and its ordered chain of beats. */
export interface SceneStory {
  aspect: ManifestationAspect;
  beats: SceneBeat[];
}

// ----------------------------------------------------------------------------
// Combat: {enemy}, {location}
// ----------------------------------------------------------------------------
const combatStories = (v: Vars): SceneStory[] => [
  // The patient stalk.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr('Cut fresh {enemy} tracks from the mud near {location} and bent to the long, patient work of following them.', v, CTX),
        fail: tr('Lost the {enemy} tracks where the ground turned to bare rock above {location}, and the trail went with them.', v, CTX),
      },
      {
        success: tr('Closed the distance through the undergrowth at {location}, downwind, until the {enemy} was a shape between the trees ahead.', v, CTX),
        fail: tr('Stepped on dead wood at the worst moment, and the {enemy} was gone into the brush of {location} before they could move.', v, CTX),
      },
      {
        success: tr('Took the {enemy} with a single strike from cover at {location}, the whole stalk paying off in one clean motion.', v, CTX),
        fail: tr('The {enemy} caught the movement at the last breath and bolted across {location}, leaving them with an empty hand and a long walk back.', v, CTX),
      },
    ],
  },
  // The defence of the fields.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr('Found a {enemy} already prowling the edges of {location} and set themselves squarely between it and the houses.', v, CTX),
        fail: tr('Reached {location} to find the {enemy} had already moved on, only broken fences left to mark its passing.', v, CTX),
      },
      {
        success: tr('Traded the first hard blows with the {enemy} at {location}, giving ground slowly to learn the reach of it.', v, CTX),
        fail: tr("Misjudged the {enemy}'s first rush at {location} and went down hard, scrambling clear with a torn shoulder.", v, CTX),
      },
      {
        success: tr("Turned the {enemy}'s own charge against it at {location} and put it down in the trampled grass.", v, CTX),
        fail: tr('Ran out of strength before the {enemy} did at {location} and had to break and run while it still stood.', v, CTX),
      },
    ],
  },
  // The hunt to the den.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr('Followed the {enemy} sign back toward its den above {location}, reading each scuff and gnawed bone along the way.', v, CTX),
        fail: tr('The {enemy} sign scattered into a dozen false trails around {location}, and not one of them led anywhere.', v, CTX),
      },
      {
        success: tr('Drew the {enemy} out of the den at {location} with a thrown stone, careful to keep it well clear of the young inside.', v, CTX),
        fail: tr('Roused more than one {enemy} at the {location} den and backed off fast, unwilling to fight the whole brood.', v, CTX),
      },
      {
        success: tr('Met the {enemy} on open ground below {location} and finished the fight on the first good opening.', v, CTX),
        fail: tr('The {enemy} fought its way back into the den at {location} and vanished inside, beyond reach for the day.', v, CTX),
      },
    ],
  },
  // A grinding war of attrition against a wounded, dangerous beast.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr('Found the {enemy} at {location} already bloodied from some earlier fight, and twice as dangerous for the pain of it.', v, CTX),
        fail: tr('Found the {enemy} at {location} gone to ground in a thicket far too dense to follow it into.', v, CTX),
      },
      {
        success: tr("Weathered the {enemy}'s first furious rush at {location} behind a raised guard, giving ground to save strength.", v, CTX),
        fail: tr('Caught the full weight of the {enemy} at {location} and went sprawling, barely rolling clear of the follow-up.', v, CTX),
      },
      {
        success: tr('Wore the {enemy} down through a long, grinding exchange at {location}, trading bruises for openings.', v, CTX),
        fail: tr('Spent everything they had on the {enemy} at {location} and watched it shake the blows off and keep coming.', v, CTX),
      },
      {
        success: tr('Put the {enemy} down at {location} on the last of their strength and sat where they stood for a long while after.', v, CTX),
        fail: tr('Broke off the fight with the {enemy} at {location} bleeding and spent, alive only because it chose not to follow.', v, CTX),
      },
    ],
  },
  // Realising the hunter has become the hunted.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr('Realised too late that the {enemy} tracks at {location} doubled back, and that the hunter had quietly become the hunted.', v, CTX),
        fail: tr('Read the doubled-back {enemy} tracks at {location} just in time and slipped away before the trap could close.', v, CTX),
      },
      {
        success: tr("Took the {enemy}'s ambush at {location} on the move, refusing to be pinned against the rocks.", v, CTX),
        fail: tr('Got pinned by the {enemy} against the rocks at {location} and spent the whole fight just staying on their feet.', v, CTX),
      },
      {
        success: tr('Turned the broken ground at {location} against the {enemy}, using the narrow rocks to face it on their own terms.', v, CTX),
        fail: tr('Lost their footing on the wet rocks at {location} at the worst moment and took a wound that slowed all that came after.', v, CTX),
      },
      {
        success: tr('Walked out of the {location} rocks bloodied and victorious, the {enemy} that had set the trap left lying in it.', v, CTX),
        fail: tr('Fought clear of the {location} ambush with their life and little else, the {enemy} still out there in the dark.', v, CTX),
      },
    ],
  },
];

// ----------------------------------------------------------------------------
// Crafting: {product}, {ingredient}
// ----------------------------------------------------------------------------
const craftingStories = (v: Vars): SceneStory[] => [
  // The steady bench.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Laid the {ingredient} out in the order their hands knew and banked the fire to an even heat for the {product}.', v, CTX),
        fail: tr('Found half the {ingredient} spoiled as they laid it out, and set the {product} aside before it had begun.', v, CTX),
      },
      {
        success: tr('Folded the {ingredient} through its first stages clean, the {product} starting to hold its shape under the heat.', v, CTX),
        fail: tr('Let the heat climb too fast and the {ingredient} seized, the half-formed {product} ruined in a breath.', v, CTX),
      },
      {
        success: tr('Lifted a finished {product} clear of the flame at the last, the {ingredient} turned through to the core.', v, CTX),
        fail: tr('Pulled the {product} a heartbeat too soon and watched it crack clean across, the {ingredient} wasted.', v, CTX),
      },
    ],
  },
  // Making do with borrowed tools.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Set up at a borrowed bench with a borrowed knife and made do, the {ingredient} for the {product} spread on a clean cloth.', v, CTX),
        fail: tr('Could not get the borrowed bench level enough to trust the {ingredient}, and gave the {product} up for the day.', v, CTX),
      },
      {
        success: tr('Caught the {ingredient} turning a moment early and adjusted by feel, coaxing the {product} past its hardest stage.', v, CTX),
        fail: tr('The borrowed knife slipped at the wrong moment and split the {ingredient}, taking the {product} with it.', v, CTX),
      },
      {
        success: tr('Drew a {product} off the bench brighter than the recipe had promised, the {ingredient} spent to the last grain.', v, CTX),
        fail: tr('Misjudged the final cooling and the {product} slumped dull and useless, the {ingredient} gone to nothing.', v, CTX),
      },
    ],
  },
  // Working through the night.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Started the {product} at dusk, sorting the cleanest {ingredient} by lamplight for the long work ahead.', v, CTX),
        fail: tr('The lamp guttered out early and they could not judge the {ingredient} by feel alone, so the {product} had to wait.', v, CTX),
      },
      {
        success: tr('Worked the {ingredient} steadily through the dark hours, the {product} taking form one careful fold at a time.', v, CTX),
        fail: tr('Nodded off for a moment over the cauldron and woke to the {ingredient} scorched, the {product} lost.', v, CTX),
      },
      {
        success: tr('Met the dawn with a flawless {product} cooling on the rack, the {ingredient} fully and perfectly turned.', v, CTX),
        fail: tr("Reached for the {product} at first light and felt it crumble, a whole night's work undone.", v, CTX),
      },
    ],
  },
];

// ----------------------------------------------------------------------------
// Art: {location}
// ----------------------------------------------------------------------------
const artStories = (v: Vars): SceneStory[] => [
  // A sketch on stone.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Walked {location} until one angle of it caught them, then chalked the first sure lines onto a flat stone.', v, CTX),
        fail: tr('Circled {location} for an hour and could not find a single honest line to start from.', v, CTX),
      },
      {
        success: tr('Let the study of {location} grow under their hand, each stroke pulling the next into its place.', v, CTX),
        fail: tr('Lost the thread halfway through the {location} sketch and watched it tangle into a knot.', v, CTX),
      },
      {
        success: tr('Set the last line on the {location} piece and a passer-by stopped dead in the road to look at it.', v, CTX),
        fail: tr('Smudged the {location} piece reaching to finish it and let the ruined thing fall from their hand.', v, CTX),
      },
    ],
  },
  // A song by the fire.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Caught a fragment of a tune watching the light move over {location} and began to hum it into shape.', v, CTX),
        fail: tr('Reached for a melody to match {location} and every line of it came out flat and wrong.', v, CTX),
      },
      {
        success: tr('Built the {location} song verse by verse until the rhythm of it settled into their chest.', v, CTX),
        fail: tr('Forgot the middle of the {location} verse and the whole song fell apart in their hands.', v, CTX),
      },
      {
        success: tr('Sang the finished {location} song at the fire and the whole circle fell quiet to hear it to the end.', v, CTX),
        fail: tr('Cracked on the last note of the {location} song and laughed it off into the silence.', v, CTX),
      },
    ],
  },
  // A carving in wood.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Chose a clean length of wood near {location} and cut the first rough shape of the piece into it.', v, CTX),
        fail: tr('Found the only good wood at {location} split through with rot and set the carving aside.', v, CTX),
      },
      {
        success: tr('Worked the grain of the {location} carving carefully, the figure beginning to look back at them.', v, CTX),
        fail: tr('Cut against the grain once and the {location} carving split clean down its length.', v, CTX),
      },
      {
        success: tr('Finished the {location} carving with a single deep stroke, and an old onlooker asked who had taught them.', v, CTX),
        fail: tr('Pressed too hard on the final cut and the {location} carving broke in two in their hands.', v, CTX),
      },
    ],
  },
];

// ----------------------------------------------------------------------------
// Dialogue: {character}, {location}
// ----------------------------------------------------------------------------
const dialogueStories = (v: Vars): SceneStory[] => [
  // A talk on the road.
  {
    aspect: 'empathy',
    beats: [
      {
        success: tr('Fell into step beside {character} at {location} and opened with a question that landed just right.', v, CTX),
        fail: tr('Caught {character} in no mood to talk at {location} and got a flat word for every opening.', v, CTX),
      },
      {
        success: tr('Found the one thing {character} would talk about for hours and let them carry the whole of it.', v, CTX),
        fail: tr('Touched a nerve with {character} without meaning to and felt the warmth go out of the talk.', v, CTX),
      },
      {
        success: tr('Parted from {character} at {location} with the easy quiet of two people who had understood each other.', v, CTX),
        fail: tr('Left {character} at {location} with the talk unfinished and a misunderstanding still between them.', v, CTX),
      },
    ],
  },
  // Waiting out the rain together.
  {
    aspect: 'empathy',
    beats: [
      {
        success: tr('Sat with {character} through a sudden downpour at {location} and traded small complaints to pass the time.', v, CTX),
        fail: tr('Tried to draw {character} out while the rain pinned them both at {location}, and got only silence for it.', v, CTX),
      },
      {
        success: tr("Swapped a real story for one of {character}'s and felt the distance between them shrink with each.", v, CTX),
        fail: tr('Pushed {character} one question too far at {location} and watched them draw back behind a polite wall.', v, CTX),
      },
      {
        success: tr('Left {character} at {location} as the rain cleared, the two of them parting on a promise to meet again.', v, CTX),
        fail: tr('Watched {character} make an excuse and slip out the moment the rain eased at {location}.', v, CTX),
      },
    ],
  },
  // A debate over wine.
  {
    aspect: 'empathy',
    beats: [
      {
        success: tr('Caught {character} mid-argument at {location} and took up the other side of it in good faith.', v, CTX),
        fail: tr("Misjudged {character}'s temper at {location} and the debate soured before it had properly begun.", v, CTX),
      },
      {
        success: tr('Matched {character} point for point until the two of them began to move an inch toward the middle.', v, CTX),
        fail: tr('Reached for a clever line against {character} and fumbled it badly enough that the room went quiet.', v, CTX),
      },
      {
        success: tr('Talked {character} all the way around to a new position at {location}, both of them the better for it.', v, CTX),
        fail: tr('Circled the same disagreement with {character} at {location} until they were both hoarse and no closer.', v, CTX),
      },
    ],
  },
];

// ----------------------------------------------------------------------------
// Encounter: {location}. Richer, event-driven stories with their own aspect.
// ----------------------------------------------------------------------------
const encounterStories = (v: Vars): SceneStory[] => [
  // A child begs aid for a sick parent.
  {
    aspect: 'empathy',
    beats: [
      {
        success: tr('A child caught their sleeve at the edge of {location}, breathless, begging help for a mother who would not wake.', v, CTX),
        fail: tr('A child ran up at {location} with a desperate story, then lost their nerve before a stranger and fled back into the crowd.', v, CTX),
      },
      {
        success: tr('Followed the child through the back lanes of {location} to a single dim room where a woman lay grey and shallow-breathing.', v, CTX),
        fail: tr('The child led them in circles through {location} and lost their own way home, the trail gone cold by dusk.', v, CTX),
      },
      {
        success: tr("Read the sickness in the woman's pallor and sent the child running for the three herbs that might break the fever.", v, CTX),
        fail: tr('Knew the look of the fever at {location}, and knew too that the only herb to break it was a hard week of travel away.', v, CTX),
      },
      {
        success: tr('Sat with the family through the worst of the night at {location} until the fever broke at dawn and the mother knew her child by name again.', v, CTX),
        fail: tr('Did everything they knew through the long night at {location}, and still the room was quiet and grieving by morning.', v, CTX),
      },
    ],
  },
  // Uncovering a thief and following them to their lair.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr("Caught the flick of a cutpurse's hand in the {location} market, a fat pouch gone from a merchant's belt in an eyeblink.", v, CTX),
        fail: tr('Saw the cutpurse too late in the {location} crush, the stolen pouch already three hands away and gone.', v, CTX),
      },
      {
        success: tr('Followed the thief out of {location} at a careless distance, learning the route by the doors they favoured.', v, CTX),
        fail: tr('Lost the thief in the warren behind {location}, every alley emptying into another exactly like it.', v, CTX),
      },
      {
        success: tr("Tracked the thief to a cellar lair beneath {location}, stacked with a whole season of other people's belongings.", v, CTX),
        fail: tr('Followed the thief to a crowded den near {location} and counted too many hard faces inside to go a step further alone.', v, CTX),
      },
      {
        success: tr('Walked out of the {location} cellar with the stolen goods and the thief trussed for the magistrate, to the open relief of the street.', v, CTX),
        fail: tr('Misjudged the lair under {location} and barely fought clear, the thief and the loot both long gone by the time they reached the door.', v, CTX),
      },
    ],
  },
  // Unearthing a buried ruin.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Noticed the wrong kind of stone underfoot at the edge of {location}, cut and squared by hands a long age ago.', v, CTX),
        fail: tr('Marked the odd stone at {location}, but the light failed before they could place why it sat so wrong.', v, CTX),
      },
      {
        success: tr('Cleared the brush and packed soil from the {location} stones until the line of a buried doorway showed through.', v, CTX),
        fail: tr('Dug at the {location} stones until the earth caved in wet and dangerous, and left the rest for a drier day.', v, CTX),
      },
      {
        success: tr('Eased through the gap into a sealed room beneath {location}, the air inside older than anything above it.', v, CTX),
        fail: tr('Squeezed into the dark beneath {location} and found the way down blocked by a fall of stone no hand could shift.', v, CTX),
      },
      {
        success: tr('Came up from beneath {location} with a relic whose markings matched a temple a province away, and a story worth the telling.', v, CTX),
        fail: tr('Found the chamber beneath {location} long since stripped bare, only the ghost of old paint left across the walls.', v, CTX),
      },
    ],
  },
  // A lost child on the slopes.
  {
    aspect: 'empathy',
    beats: [
      {
        success: tr('Heard thin crying off the path near {location} that did not sound like any animal.', v, CTX),
        fail: tr('Chased a thin sound off the path at {location} until it faded, unsure if it had been a child or just the wind.', v, CTX),
      },
      {
        success: tr('Worked back and forth across the slope above {location} until they found small footprints leading the wrong way.', v, CTX),
        fail: tr('Searched the brush above {location} until dark without a single sign, and had to mark the place to try again.', v, CTX),
      },
      {
        success: tr('Found the child wedged on a ledge below {location}, too frightened to climb up or down.', v, CTX),
        fail: tr('Found where the child had slipped below {location}, the ledge empty and the drop beyond it long.', v, CTX),
      },
      {
        success: tr('Carried the child back into {location} on their shoulders to a mother who had given up hope an hour before.', v, CTX),
        fail: tr('Reached the ledge below {location} too late, and carried back into town only the news no parent wants to hear.', v, CTX),
      },
    ],
  },
  // Breaking up a bandit ambush on the road.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr('Came over a rise near {location} onto a knot of bandits already closing on a stranded merchant cart.', v, CTX),
        fail: tr('Topped the rise near {location} to find the ambush already won, the cart looted and the road gone quiet.', v, CTX),
      },
      {
        success: tr('Put themselves between the cart and the bandits at {location} and made the first of them think twice.', v, CTX),
        fail: tr('Counted the bandits at {location}, counted them again, and pulled the merchant into cover rather than die for cargo.', v, CTX),
      },
      {
        success: tr("Broke the bandits' nerve one at a time at {location} until the boldest was the only one still on his feet.", v, CTX),
        fail: tr('Held for a while at {location}, then took a blade across the ribs and had to give ground, the cart lost.', v, CTX),
      },
      {
        success: tr('Saw the merchant safe down the road from {location} with their goods intact and a debt of thanks they could never repay.', v, CTX),
        fail: tr('Drove the last bandit off at {location} a breath too late for the merchant, and sat a long while with that.', v, CTX),
      },
    ],
  },
  // Following a strange light to a forgotten shrine.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Followed a light that had no business being there up into the hills above {location} after the lanterns were out.', v, CTX),
        fail: tr('Chased a light above {location} that winked out the moment they drew near, leaving only cold grass underfoot.', v, CTX),
      },
      {
        success: tr('Tracked the glow to an old shrine above {location}, its offering bowl somehow still faintly warm.', v, CTX),
        fail: tr('Found the path to the shrine above {location} crumbling away underfoot, and let prudence win over curiosity.', v, CTX),
      },
      {
        success: tr('Read the worn prayers carved around the {location} shrine and understood what had been waiting there to be noticed.', v, CTX),
        fail: tr('Stood in the shrine above {location} as the strange light guttered out for good, its meaning kept to itself.', v, CTX),
      },
      {
        success: tr("Came down from the hills above {location} with a careful rubbing of the shrine's prayers and the odd sense of having been thanked.", v, CTX),
        fail: tr('Left the shrine above {location} no wiser than they came, the light just one more thing the world would not explain.', v, CTX),
      },
    ],
  },
  // A dying hermit passes on a craft before the end.
  {
    aspect: 'empathy',
    beats: [
      {
        success: tr('Found an old hermit failing alone in a hut above {location}, too proud to call for help and too weak to refuse it.', v, CTX),
        fail: tr('Reached the hut above {location} to find it cold and empty, the hermit gone on ahead of any help.', v, CTX),
      },
      {
        success: tr("Kept the hermit's fire and broth going for three days at {location}, listening to a lifetime told out of order.", v, CTX),
        fail: tr('Sat with the hermit at {location} through one bad night, and by the second the talking had stopped.', v, CTX),
      },
      {
        success: tr("Took down the hermit's one real secret at {location} the way it was meant to be passed, hand over hand.", v, CTX),
        fail: tr("Lost the thread of the hermit's teaching at {location}, the words coming too thin and scattered to follow.", v, CTX),
      },
      {
        success: tr('Buried the hermit on the hill above {location} as asked, and came down carrying a craft that had nearly died with them.', v, CTX),
        fail: tr('Buried the hermit above {location} with the lesson half-learned, and felt the loss of it the whole walk down.', v, CTX),
      },
    ],
  },
  // Mending a feud between two estranged brothers.
  {
    aspect: 'empathy',
    beats: [
      {
        success: tr('Stumbled into a cold feud between two brothers at {location}, a shared inheritance turned to a wall of silence.', v, CTX),
        fail: tr('Got waved off the moment they mentioned the feud at {location}, both brothers united only in telling them to leave it.', v, CTX),
      },
      {
        success: tr("Won enough of the elder brother's trust at {location} to hear the slight that had started it all, years stale.", v, CTX),
        fail: tr("Took the elder brother's side too plainly at {location} and lost the ear of the younger for good.", v, CTX),
      },
      {
        success: tr("Carried the younger brother's true account back across {location} and set the old story straight between them.", v, CTX),
        fail: tr('Carried the wrong word between the brothers at {location} and watched the wall go up a course higher.', v, CTX),
      },
      {
        success: tr("Sat at the same table as both brothers at {location} by week's end, the inheritance forgotten over a shared jug.", v, CTX),
        fail: tr('Left {location} with the brothers no closer, having learned that some walls are not theirs to pull down.', v, CTX),
      },
    ],
  },
  // Guiding a blind elder home through a storm.
  {
    aspect: 'empathy',
    beats: [
      {
        success: tr('Found a blind elder caught out by a turning storm on the road past {location}, feeling for a wall that was not there.', v, CTX),
        fail: tr('Spotted the elder too far off in the rain past {location}, and the dark swallowed them both before they could meet.', v, CTX),
      },
      {
        success: tr("Took the elder's arm and matched their slow pace through the worst of the wind off {location}.", v, CTX),
        fail: tr('Lost the path with the elder in the blinding rain near {location} and had to shelter under a ledge till it broke.', v, CTX),
      },
      {
        success: tr('Found the right lane back into {location} by the smell of woodsmoke when sight was useless to them both.', v, CTX),
        fail: tr('Wandered the wrong way out of {location} in the storm and spent the night talking the frightened elder calm.', v, CTX),
      },
      {
        success: tr('Brought the elder to their own door in {location} dripping and laughing, walked home by a stranger turned friend.', v, CTX),
        fail: tr('Got the elder to shelter at last near {location}, soaked to the bone, the right door still a long search away.', v, CTX),
      },
    ],
  },
  // Clearing the name of someone the town has shunned.
  {
    aspect: 'empathy',
    beats: [
      {
        success: tr('Found a whole stretch of {location} turned cold against one quiet woman, blamed for a theft on no real proof.', v, CTX),
        fail: tr('Asked one question too many about the shunned woman at {location} and found the cold turned on them instead.', v, CTX),
      },
      {
        success: tr('Walked {location} patiently piecing together who had really been near the strongbox that night.', v, CTX),
        fail: tr("Chased the wrong lead through {location} for two days while the woman's name sank further.", v, CTX),
      },
      {
        success: tr("Laid the true account out plainly in the {location} square, the real culprit's story falling apart under it.", v, CTX),
        fail: tr('Named the truth too soon at {location} with too little to back it, and watched it bounce off the crowd.', v, CTX),
      },
      {
        success: tr('Saw the woman walk through {location} with her name clean again, past neighbours who would no longer meet her eye.', v, CTX),
        fail: tr('Left {location} unable to shift the verdict of a crowd that had already decided, the woman no freer for the trying.', v, CTX),
      },
    ],
  },
  // Talking two hotheads down from a duel.
  {
    aspect: 'empathy',
    beats: [
      {
        success: tr('Came on two young cultivators squaring off at {location} over an insult neither could quite name any more.', v, CTX),
        fail: tr('Reached the clearing at {location} as the first strike landed, too late for any words to matter.', v, CTX),
      },
      {
        success: tr('Talked the seconds into one more delay at {location}, buying time the hotter heads did not want.', v, CTX),
        fail: tr("Got brushed aside by both parties at {location}, the duel too far gone for an outsider's voice.", v, CTX),
      },
      {
        success: tr('Drew the real grievance out of the challenger at {location}, smaller and sadder than the blades suggested.', v, CTX),
        fail: tr('Misread which one needed the way out at {location} and offered it to the wrong proud face.', v, CTX),
      },
      {
        success: tr('Sent both duellists home from {location} stiff and embarrassed and entirely alive, the matter quietly buried.', v, CTX),
        fail: tr('Watched the duel run at {location} despite everything, and helped carry the loser to a healer afterward.', v, CTX),
      },
    ],
  },
  // Pulling people from a burning town.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr('Smelled smoke over {location} before the bell rang and was running toward it while others still stood frozen.', v, CTX),
        fail: tr('Reached the fire at {location} as a wall came down across the only door, the way in already gone.', v, CTX),
      },
      {
        success: tr('Kicked through a shutter at {location} and pulled a coughing family into the street one at a time.', v, CTX),
        fail: tr('Took a lungful of smoke at {location} and had to fall back, hauling out only half of who was inside.', v, CTX),
      },
      {
        success: tr('Set a bucket line working from the {location} well and turned the fire before it took the next roof.', v, CTX),
        fail: tr('Lost two more houses at {location} to the wind before the flames finally ran out of timber.', v, CTX),
      },
      {
        success: tr('Stood in the wet ash of {location} at dawn, scorched and hoarse, and counted every name as present.', v, CTX),
        fail: tr('Walked the burned row of {location} at dawn, and the count came up short by more than the houses.', v, CTX),
      },
    ],
  },
  // Tracking slavers to free a stolen child.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr("Heard a mother's accusation in the {location} market that slavers had taken her boy in the night.", v, CTX),
        fail: tr("Got to the {location} market a day after the slavers' wagon had already rolled, the trail gone cold.", v, CTX),
      },
      {
        success: tr("Cut the slavers' wheel-ruts out of the mud east of {location} and followed them at a hard walk.", v, CTX),
        fail: tr('Lost the wagon tracks where three roads met past {location}, and guessed wrong at the fork.', v, CTX),
      },
      {
        success: tr('Found the slavers camped careless in a hollow past {location}, the children chained under a single guard.', v, CTX),
        fail: tr("Found the slavers' camp past {location} far larger than the rumours, and counted the odds too long.", v, CTX),
      },
      {
        success: tr('Walked the children back into {location} blinking in the sun, the slavers left for the road patrol to collect.', v, CTX),
        fail: tr('Freed who they could from the {location} slavers and ran, the wagon scattering the rest into the dark.', v, CTX),
      },
    ],
  },
  // Digging miners out of a collapse.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr('Felt the ground jump under {location} and saw the dust plume go up from the old workings.', v, CTX),
        fail: tr('Reached the {location} pit-head to find the shaft already choked floor to roof, the trapped beyond reach.', v, CTX),
      },
      {
        success: tr('Read the timbers at the {location} mine mouth and found the one gap that had not yet come down.', v, CTX),
        fail: tr('Started in at the {location} collapse and felt the roof shift, forced back before it took them too.', v, CTX),
      },
      {
        success: tr('Cleared a crawl-space through the {location} fall by hand, passing rock back along a chain of villagers.', v, CTX),
        fail: tr('Dug at the {location} fall for a day and a night and broke through only into more stone.', v, CTX),
      },
      {
        success: tr('Brought the last miner out into {location} on a stretcher of coats, filthy and breathing and alive.', v, CTX),
        fail: tr('Reached the trapped miners at {location} as the last of their air ran out, the rescue come too slow.', v, CTX),
      },
    ],
  },
  // Bringing down a corrupt official bleeding the market.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr("Heard the same complaint in three corners of {location}: a magistrate's clerk bleeding the market dry.", v, CTX),
        fail: tr("Asked about the clerk's fees once at {location} and watched every stall-keeper suddenly find work to do.", v, CTX),
      },
      {
        success: tr("Won a frightened vendor's ledger at {location}, the clerk's skimming written small in the margins.", v, CTX),
        fail: tr('Reached for proof at {location} and found the clerk had bought or frightened every witness first.', v, CTX),
      },
      {
        success: tr('Laid the ledger before the visiting censor at {location} before the clerk could learn it was gone.', v, CTX),
        fail: tr("Took the ledger to the wrong official at {location}, one already in the clerk's pocket, and lost it.", v, CTX),
      },
      {
        success: tr('Watched the clerk marched out of {location} in his own chains, the market keeping its coin for once.', v, CTX),
        fail: tr('Saw the clerk slip the charge at {location} and leave town richer, the vendors poorer for having hoped.', v, CTX),
      },
    ],
  },
  // Hauling a carter from a flooded ford.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr('Heard shouting from the swollen ford below {location} and saw a cart going over in the brown water.', v, CTX),
        fail: tr('Reached the ford below {location} as the cart rolled under, the river already closed over it.', v, CTX),
      },
      {
        success: tr('Got a rope around a {location} fence-post and waded in against a current that wanted them gone.', v, CTX),
        fail: tr('Lost their footing in the {location} flood and barely hauled themselves back, the far bank impossible.', v, CTX),
      },
      {
        success: tr('Reached the carter clinging to a {location} snag and pried his frozen hands loose one finger at a time.', v, CTX),
        fail: tr('Got a hand to the carter at {location} just as the snag tore free and the water took him on.', v, CTX),
      },
      {
        success: tr('Dragged the carter up the {location} bank half-drowned and pounded the river back out of him.', v, CTX),
        fail: tr('Came out of the {location} flood alone and empty-handed, the river keeping what it had taken.', v, CTX),
      },
    ],
  },
  // Holding a hamlet through a night of beasts.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr('Reached a hamlet near {location} at dusk to find the shutters barred and beasts already circling in the dark.', v, CTX),
        fail: tr('Found the hamlet near {location} already broken open on arrival, the fight long over.', v, CTX),
      },
      {
        success: tr("Set the {location} hamlet's few defenders where they would do most good and took the weakest wall alone.", v, CTX),
        fail: tr('Spread the {location} defenders too thin and watched the beasts find the gap before midnight.', v, CTX),
      },
      {
        success: tr('Held the {location} wall through wave after wave, voice gone hoarse from calling the next one early.', v, CTX),
        fail: tr('Held the {location} wall until a fresh pack came out of the trees and the line finally bent.', v, CTX),
      },
      {
        success: tr('Watched the dawn break clean over the {location} hamlet, every roof still standing and every door still shut.', v, CTX),
        fail: tr('Saw the sun come up on the {location} hamlet half-saved, mourning what the long night had cost.', v, CTX),
      },
    ],
  },
  // Running down a poisoner selling tainted pills.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr('Traced a string of sudden sicknesses around {location} back to one smiling seller of cheap cure-pills.', v, CTX),
        fail: tr('Suspected the pill-seller at {location} too openly, and by morning the stall and the seller were both gone.', v, CTX),
      },
      {
        success: tr('Bought a {location} pill and broke it down by smell and taste, finding the slow poison cut into the cure.', v, CTX),
        fail: tr("Could not pin the bad batch at {location}, the seller's stock too mixed with the real thing to tell apart.", v, CTX),
      },
      {
        success: tr('Followed the seller from {location} to the back room where the false pills were pressed by the tray.', v, CTX),
        fail: tr('Cornered the seller at {location} a beat too late, the press already smashed and the proof in the fire.', v, CTX),
      },
      {
        success: tr('Shut the {location} poison trade down for good and got the antidote to every door that had bought from it.', v, CTX),
        fail: tr('Ran the poisoner out of {location}, too late to stop the bad pills going further than the warning could chase.', v, CTX),
      },
    ],
  },
  // Recovering a faded mural before a hall is torn down.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Found a faded mural under the whitewash of an old hall in {location}, figures still moving under the grime.', v, CTX),
        fail: tr('Scrubbed at the {location} wall too hard and watched a corner of the old paint flake away into dust.', v, CTX),
      },
      {
        success: tr("Cleaned the {location} mural a hand's breadth at a time, a procession surfacing scene by scene.", v, CTX),
        fail: tr('Lost the sense of the {location} mural where damp had eaten the middle clean out of the story.', v, CTX),
      },
      {
        success: tr("Read the order of the {location} mural's panels right and saw it told of a flood and a vow long forgotten.", v, CTX),
        fail: tr("Misread the {location} mural's sequence and tangled its meaning past any untangling.", v, CTX),
      },
      {
        success: tr('Copied the whole {location} mural to clean paper before the hall came down, the vow saved for whoever came next.', v, CTX),
        fail: tr('Left the {location} mural to the wreckers in the end, carrying away only a few panels and a sense of loss.', v, CTX),
      },
    ],
  },
  // Working out the lock on a sealed ruin door.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Found a sealed door in a ruin below {location}, its lock a ring of symbols and no keyhole at all.', v, CTX),
        fail: tr('Worked at the {location} door until a wrong push set a stone grinding, and backed off before it fell.', v, CTX),
      },
      {
        success: tr("Mapped the {location} door's symbols against the carvings in the outer hall, hunting the repeated few.", v, CTX),
        fail: tr('Ran out of lamp oil at the {location} door with the pattern still only half-copied in the dark.', v, CTX),
      },
      {
        success: tr("Turned the {location} door's rings to match the old hall's order and felt the first bolt give.", v, CTX),
        fail: tr('Forced the {location} rings the wrong way and heard something behind the wall lock for good.', v, CTX),
      },
      {
        success: tr('Stepped through the open {location} door into a room no one had breathed in for centuries, every shelf intact.', v, CTX),
        fail: tr('Left the {location} door beaten, the trick of it kept by whoever had sealed it so well.', v, CTX),
      },
    ],
  },
  // Reaching a flower that blooms one night a decade.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Heard that a flower above {location} blooms one night in ten years, and that this was the night.', v, CTX),
        fail: tr('Climbed for the {location} bloom and reached the meadow a day late, the petals already curling shut.', v, CTX),
      },
      {
        success: tr('Found the path to the {location} heights washed out and worked along the ridgeline by feel in the dark.', v, CTX),
        fail: tr('Lost the way up to the {location} meadow in the dark and circled back, the night burning away.', v, CTX),
      },
      {
        success: tr('Reached the {location} meadow as the first buds split, the whole slope coming alight at once.', v, CTX),
        fail: tr('Reached the {location} meadow as a cold wind came through and shut the buds before they could open.', v, CTX),
      },
      {
        success: tr('Watched the {location} flowers burn through their one night and pressed a single bloom to mark the decade by.', v, CTX),
        fail: tr('Watched the {location} bloom pass behind cloud and rain, caught only in glimpses and gone for ten more years.', v, CTX),
      },
    ],
  },
  // Finding an uncharted cave of glowing crystal.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Felt a cool draft from a crack in the rock near {location} where no cave was marked on any map.', v, CTX),
        fail: tr('Squeezed at the {location} crack until the rock pinched too tight, the draft mocking from beyond reach.', v, CTX),
      },
      {
        success: tr('Worked down through the {location} crack into a passage that widened the deeper it went.', v, CTX),
        fail: tr('Got turned around in the {location} dark and spent the last of the lamp finding the way back out.', v, CTX),
      },
      {
        success: tr('Came out into a {location} cavern hung with crystals that drank the lamplight and gave back a glow of their own.', v, CTX),
        fail: tr('Reached a {location} chamber where the floor fell away into black water, the far side beyond any safe crossing.', v, CTX),
      },
      {
        success: tr('Mapped the glowing {location} cavern by its own light and came up with a wonder to carry back to anyone who would hear it.', v, CTX),
        fail: tr('Left the {location} depths with only half a map and a cold sense of how easily it could have ended.', v, CTX),
      },
    ],
  },
  // Finishing a dead master's unfinished work.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr("Found an abandoned workshop near {location}, a master's final piece left half-made on the bench.", v, CTX),
        fail: tr('Found the {location} workshop, but the half-made piece had warped past saving in the years of damp.', v, CTX),
      },
      {
        success: tr("Read the master's notes pinned around the {location} bench until the unfinished design came clear.", v, CTX),
        fail: tr("Could not make sense of the {location} master's shorthand, the last steps locked away with them.", v, CTX),
      },
      {
        success: tr("Took up the master's own tools at {location} and matched their hand stroke for careful stroke.", v, CTX),
        fail: tr("Ruined the delicate join at {location} that had been left for last, the piece cracking under a stranger's hand.", v, CTX),
      },
      {
        success: tr("Finished the master's work at {location} the way it was meant to end, and signed it with both their names.", v, CTX),
        fail: tr('Set the {location} piece down beaten, some hands not meant to finish what another began.', v, CTX),
      },
    ],
  },
  // Chasing strange music to a forgotten instrument.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Followed a thread of music into the woods past {location} that no village fire could account for.', v, CTX),
        fail: tr('Chased the music past {location} until it thinned into birdsong and the ordinary noise of trees.', v, CTX),
      },
      {
        success: tr('Tracked the {location} music to a hollow where the wind played an old instrument left hanging in a tree.', v, CTX),
        fail: tr('Lost the {location} tune in a maze of identical clearings, each one quieter than the last.', v, CTX),
      },
      {
        success: tr('Took the weathered instrument down from the {location} tree and coaxed the same eerie note out of it by hand.', v, CTX),
        fail: tr('Reached for the {location} instrument and watched it crumble at a touch, its song gone with it.', v, CTX),
      },
      {
        success: tr('Carried the {location} song back to the village and taught the strange tune to anyone who would learn it.', v, CTX),
        fail: tr('Left the {location} hollow with the melody already slipping, hummed wrong by the time they reached the road.', v, CTX),
      },
    ],
  },
  // Reckoning out the spot a map fragment marks.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Won a torn corner of an old map in a {location} game of chance, a cache marked just off its ragged edge.', v, CTX),
        fail: tr('Lost the {location} map corner to the next hand before reading more than half of what it showed.', v, CTX),
      },
      {
        success: tr("Matched the {location} fragment's coastline to the real shore and worked out where the missing edge would fall.", v, CTX),
        fail: tr('Walked the {location} shore for a day before admitting the fragment could fit a hundred coves just like it.', v, CTX),
      },
      {
        success: tr("Paced out the cache's bearing from the one landmark the {location} fragment shared with the world.", v, CTX),
        fail: tr('Dug three wrong holes along the {location} shore and ran out of daylight and patience together.', v, CTX),
      },
      {
        success: tr("Turned up the {location} cache exactly where the reckoning said, a long-dead trader's stake waiting in the dark.", v, CTX),
        fail: tr('Found the {location} cache already emptied, someone with the other half of the map long ahead of them.', v, CTX),
      },
    ],
  },
  // Reassembling a lost cultivation method from scattered pages.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Came across scattered pages of a lost cultivation method in a {location} market, sold for scrap by the bundle.', v, CTX),
        fail: tr("Reached the {location} stall as the last loose pages went into a buyer's sack and out the door.", v, CTX),
      },
      {
        success: tr('Spent a week in {location} buying the pages back one stall at a time, never letting on their worth.', v, CTX),
        fail: tr('Bought widely in {location} and still came up missing the pages that mattered, the method gap-toothed.', v, CTX),
      },
      {
        success: tr('Laid the {location} pages out in order and read the method whole for the first time in who knew how long.', v, CTX),
        fail: tr('Ordered the {location} pages a dozen ways and could not make the broken sequence cohere.', v, CTX),
      },
      {
        success: tr('Practised the reassembled {location} method until the first form came right, a dead art breathing again.', v, CTX),
        fail: tr('Left the {location} method half-understood, knowing it would take a teacher long gone to finish the lesson.', v, CTX),
      },
    ],
  },
  // Reconciling a runaway apprentice with their master.
  {
    aspect: 'empathy',
    beats: [
      {
        success: tr('Found a runaway apprentice hiding in a barn outside {location}, too ashamed of a ruined batch to go home.', v, CTX),
        fail: tr('Reached the barn outside {location} to find only a cold hollow in the straw where the apprentice had been.', v, CTX),
      },
      {
        success: tr("Drew the whole story out of the apprentice at {location}: one spoiled crucible and a master's hard words.", v, CTX),
        fail: tr('Pushed the apprentice too hard for the story at {location} and watched them clam shut and edge toward the door.', v, CTX),
      },
      {
        success: tr("Carried the apprentice's side back to the master at {location} and found the old temper already cooling into worry.", v, CTX),
        fail: tr('Found the master at {location} too proud to hear it, the door half-shut before the first word was out.', v, CTX),
      },
      {
        success: tr('Walked the apprentice back through the {location} gate to a master who met them halfway across the yard.', v, CTX),
        fail: tr('Left {location} with apprentice and master each sure they were owed the first apology, and neither giving it.', v, CTX),
      },
    ],
  },
  // Nursing a snared beast back to the wild.
  {
    aspect: 'empathy',
    beats: [
      {
        success: tr('Found a half-grown beast snared and starving in the brush near {location}, too weak to do more than bare its teeth.', v, CTX),
        fail: tr('Came on the snare near {location} sprung and empty, a dark trail leading off into ground too rough to follow.', v, CTX),
      },
      {
        success: tr('Worked the snare-wire off the beast at {location} a careful turn at a time, talking low the whole while.', v, CTX),
        fail: tr('Reached for the trapped beast at {location} and took a raking bite for it, forced to back off and let it be.', v, CTX),
      },
      {
        success: tr('Nursed the beast in a {location} lean-to for a week, until it would take meat from an open hand.', v, CTX),
        fail: tr('Did what they could for the beast at {location}, but the wound had gone bad days before they ever found it.', v, CTX),
      },
      {
        success: tr('Watched the healed beast slip back into the hills above {location}, pausing once at the treeline to look back.', v, CTX),
        fail: tr('Buried the beast at the edge of {location} and sat with the small grave longer than they had meant to.', v, CTX),
      },
    ],
  },
  // Stepping in for a festival's missing storyteller.
  {
    aspect: 'empathy',
    beats: [
      {
        success: tr('Arrived in {location} to find the festival half-ruined, the hired storyteller taken ill the very morning of it.', v, CTX),
        fail: tr('Reached {location} as the crowd was already drifting home, the cancelled festival nothing but lanterns going dark.', v, CTX),
      },
      {
        success: tr('Offered to stand in at {location} and spent the afternoon dredging up half-remembered tales for a doubtful crowd.', v, CTX),
        fail: tr('Froze in front of the {location} crowd, every story they knew gone clean out of their head at once.', v, CTX),
      },
      {
        success: tr('Found the one tale the {location} square would go quiet for and rode it on into the evening.', v, CTX),
        fail: tr('Lost the {location} crowd to a wandering juggler halfway through, and finished to a handful of polite stragglers.', v, CTX),
      },
      {
        success: tr('Closed the {location} festival to a packed square and a child asking when the strange storyteller would come again.', v, CTX),
        fail: tr('Slipped out of {location} as the festival guttered out early, leaving the lanterns to whoever stayed.', v, CTX),
      },
    ],
  },
  // Bringing two feuding houses to a wedding.
  {
    aspect: 'empathy',
    beats: [
      {
        success: tr('Caught two young lovers trading notes through a wall in {location}, kept apart by families that would not bend.', v, CTX),
        fail: tr("Heard the lovers' story in {location} only after one family had already packed the daughter off elsewhere.", v, CTX),
      },
      {
        success: tr('Carried word between the two houses of {location}, learning each side feared the same loss for different reasons.', v, CTX),
        fail: tr('Got caught carrying a note in {location} and was named a meddler by both families at once.', v, CTX),
      },
      {
        success: tr('Found the one old debt of gratitude that still bound the two {location} houses and laid it gently on the table.', v, CTX),
        fail: tr('Reached for a reason the {location} families might share and found only older grievances stacked behind the new.', v, CTX),
      },
      {
        success: tr('Stood at the back of a small {location} wedding that should never have happened, and slipped away before the toast.', v, CTX),
        fail: tr('Left {location} with the lovers still parted by a wall, having learned that some walls outlast everyone behind them.', v, CTX),
      },
    ],
  },
  // Walking a haunted returning soldier the last mile home.
  {
    aspect: 'empathy',
    beats: [
      {
        success: tr('Fell in beside a returning soldier on the road to {location} who slowed with every step toward home.', v, CTX),
        fail: tr('Lost the soldier at a {location} crossroads, where they turned off the home road without a word of why.', v, CTX),
      },
      {
        success: tr('Walked easy beside the soldier near {location}, asking nothing, until the talking started on its own.', v, CTX),
        fail: tr('Asked the soldier one question too sharp near {location} and watched the shutters come down for good.', v, CTX),
      },
      {
        success: tr('Heard the worst of it spill out at a {location} wayhouse, the thing the soldier could not carry through the door alone.', v, CTX),
        fail: tr('Sat with the soldier at {location} through a long silence that no story ever climbed out of.', v, CTX),
      },
      {
        success: tr('Walked the soldier the last mile to a {location} door that opened before they could knock.', v, CTX),
        fail: tr('Saw the soldier to the edge of {location} and watched them stand a long while at the gate, unable to go in.', v, CTX),
      },
    ],
  },
  // Working a village healer through a plague.
  {
    aspect: 'empathy',
    beats: [
      {
        success: tr('Reached {location} to find one healer worn to the bone against a fever running house to house.', v, CTX),
        fail: tr('Found {location} already barred and quarantined, the gate guards turning every traveller back at spearpoint.', v, CTX),
      },
      {
        success: tr("Took half the healer's rounds in {location}, learning the brewing and the binding on the move.", v, CTX),
        fail: tr('Mixed a draught wrong in {location} under the rush and had to throw the whole batch out, a day lost.', v, CTX),
      },
      {
        success: tr('Ran the {location} sickrooms through the worst nights, trading sleep for one more bowl carried, one more brow cooled.', v, CTX),
        fail: tr('Caught the fever themselves in {location} and spent three days flat on a cot, no use to anyone.', v, CTX),
      },
      {
        success: tr('Walked out of {location} when the fever finally broke across the town, leaving a healer who could sleep at last.', v, CTX),
        fail: tr('Left {location} when the worst had passed, the streets quieter than a town that size should ever be.', v, CTX),
      },
    ],
  },
  // A night of company for a lonely beacon keeper.
  {
    aspect: 'empathy',
    beats: [
      {
        success: tr('Climbed to a lonely beacon tower above {location} for shelter and found a keeper starved more for company than food.', v, CTX),
        fail: tr('Found the {location} beacon dark and the keeper gone, the long climb up wasted on an empty room.', v, CTX),
      },
      {
        success: tr('Split a meal and a long evening with the {location} keeper, who had not spoken to a soul in a season.', v, CTX),
        fail: tr('Could not draw two words from the {location} keeper, who watched the dark sea and let the silence sit.', v, CTX),
      },
      {
        success: tr("Heard the whole of the keeper's life by the {location} fire, every wreck warned off and every one missed.", v, CTX),
        fail: tr('Let the talk run thin at the {location} beacon and watched the keeper drift back to the cold window.', v, CTX),
      },
      {
        success: tr('Left the {location} beacon at dawn promising to climb back through one day, and meaning it.', v, CTX),
        fail: tr('Climbed down from the {location} beacon at dawn, the keeper already turned back to the empty sea.', v, CTX),
      },
    ],
  },
  // Cornering a maddened beast loose in a market.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr('Came into the {location} market as a maddened beast broke its tether and sent the stalls scattering.', v, CTX),
        fail: tr('Reached the {location} market as the beast crashed out the far side, leaving overturned carts and screaming behind.', v, CTX),
      },
      {
        success: tr('Put themselves between the beast and a fallen child at {location}, arms wide, voice low and steady.', v, CTX),
        fail: tr('Lunged for the beast too early at {location} and only drove it deeper into the packed crowd.', v, CTX),
      },
      {
        success: tr('Herded the beast out of the {location} crush toward an empty pen, cutting off every turn it tried.', v, CTX),
        fail: tr('Lost the beast around a corner of {location} and heard the screaming start up again a street over.', v, CTX),
      },
      {
        success: tr('Got the gate shut on the beast at {location} with no one trampled and the creature itself unharmed.', v, CTX),
        fail: tr('Brought the {location} beast down in the end, but only after it had cut a path no one would soon forget.', v, CTX),
      },
    ],
  },
  // Shoring up a failing levee before it breaks.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr('Saw the river gnawing at a {location} levee already weeping water through a dozen seams.', v, CTX),
        fail: tr('Reached the {location} levee as the first section let go, a brown wall of water already loose in the fields.', v, CTX),
      },
      {
        success: tr('Threw the first sandbags onto the worst of the {location} seam and bawled the bystanders into a line.', v, CTX),
        fail: tr('Worked the wrong stretch of the {location} levee while the real breach widened unwatched behind them.', v, CTX),
      },
      {
        success: tr('Held the {location} seam through the night, every hand on the line passing weight against the river.', v, CTX),
        fail: tr('Lost the {location} line when the bank slumped, the sandbags swallowed faster than they could be set.', v, CTX),
      },
      {
        success: tr('Watched the {location} river crest and fall short of the mended bank by a hand, the fields behind it dry.', v, CTX),
        fail: tr('Got the last of {location} to high ground before the levee went, the harvest lost but no one with it.', v, CTX),
      },
    ],
  },
  // Leading travellers down out of a blizzard pass.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr('Found a knot of travellers snowblind and stalled in the pass above {location}, circling their own tracks.', v, CTX),
        fail: tr('Reached the {location} pass to find the drifts already over the road and the travellers nowhere in the white.', v, CTX),
      },
      {
        success: tr('Roped the {location} travellers together and broke trail downward by the lean of the wind alone.', v, CTX),
        fail: tr('Lost a traveller off the {location} line in the whiteout and burned an hour finding them again.', v, CTX),
      },
      {
        success: tr('Read the buried {location} road by the shape of the rocks and kept the line moving when it wanted to stop.', v, CTX),
        fail: tr('Took shelter against a {location} outcrop as the storm worsened, the descent too deadly to chance.', v, CTX),
      },
      {
        success: tr('Brought the whole {location} party down below the treeline by dusk, frostbitten and footsore and alive.', v, CTX),
        fail: tr('Got most of the {location} party off the pass, and went back up at first light for the one who fell behind.', v, CTX),
      },
    ],
  },
  // Standing up to a strongman extorting the market.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr('Found a strongman and his crew squeezing every stall in {location} for a cut nobody dared refuse.', v, CTX),
        fail: tr('Asked the wrong vendor about the strongman at {location} and had the crew watching them by noon.', v, CTX),
      },
      {
        success: tr("Took the strongman's measure across a {location} table, letting him talk himself into a corner.", v, CTX),
        fail: tr('Pushed the strongman too soon at {location} and ended the talk with a thrown table and a drawn blade.', v, CTX),
      },
      {
        success: tr('Faced the crew down one at a time in the {location} lane, peeling the bravest off the rest.', v, CTX),
        fail: tr('Got rushed by the whole crew at once at {location} and gave ground bloody down the length of the street.', v, CTX),
      },
      {
        success: tr('Sent the strongman limping out of {location} for good, the stalls keeping their own coin by nightfall.', v, CTX),
        fail: tr('Drove the crew out of {location} for a week at best, knowing their kind always drifts back in time.', v, CTX),
      },
    ],
  },
  // Turning a stampede before it goes off a cliff.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr('Saw a beast-spooked herd break for the cliffs above {location}, a wall of horns gathering speed.', v, CTX),
        fail: tr('Reached the {location} ridge as the leaders went over, the rest of the herd still pouring after them.', v, CTX),
      },
      {
        success: tr('Cut across the {location} flank of the stampede waving a torch, leaning the front of it off the drop.', v, CTX),
        fail: tr('Got swept up in the {location} herd and spent the run just staying on their feet and out from underhoof.', v, CTX),
      },
      {
        success: tr('Turned the lead beasts at {location} a few degrees at a time until the whole herd swung wide of the edge.', v, CTX),
        fail: tr('Bent the {location} herd once and lost it again when a second beast burst from the brush behind.', v, CTX),
      },
      {
        success: tr('Watched the {location} herd mill to a stop in the meadow short of the cliff, blowing hard and whole.', v, CTX),
        fail: tr('Saved most of the {location} herd from the cliff, and stood a while at the edge counting what the panic took.', v, CTX),
      },
    ],
  },
  // Stopping a runaway cart in a crowded street.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr('Saw a horse bolt with a loaded cart down the crowded main street of {location}, the driver already thrown.', v, CTX),
        fail: tr('Reached the {location} street as the cart was already through it, a wake of scattered baskets and bruises.', v, CTX),
      },
      {
        success: tr('Sprinted alongside the runaway cart at {location} and got a hand to the harness on the third lunge.', v, CTX),
        fail: tr('Missed the harness twice at {location} and had to throw themselves clear of the wheels at the last.', v, CTX),
      },
      {
        success: tr("Hauled the panicked horse's head around at {location}, talking it down out of the run by main strength.", v, CTX),
        fail: tr('Slowed the {location} cart but could not stop it, the horse dragging them the last stretch into a wall.', v, CTX),
      },
      {
        success: tr('Brought the cart to a stop at the end of the {location} street with not one bystander down, hands raw from the reins.', v, CTX),
        fail: tr('Got the {location} cart stopped at last against a fruit stall, the street unhurt but for the splintered cart.', v, CTX),
      },
    ],
  },
  // Shielding a wrongly-hunted fugitive from a mob.
  {
    aspect: 'agency',
    beats: [
      {
        success: tr('Found a ragged fugitive run to ground in {location}, and a mob behind them surer of the crime than any proof.', v, CTX),
        fail: tr('Reached the {location} square as the mob closed in, too many hands already on the cornered stranger.', v, CTX),
      },
      {
        success: tr('Stepped between the fugitive and the {location} mob and bought a breath by asking who had actually seen it done.', v, CTX),
        fail: tr('Caught the {location} mob mid-surge and got shoved aside with the stranger, the question lost in the noise.', v, CTX),
      },
      {
        success: tr('Pulled the real story out of the fugitive in the {location} press, the kind that holds up to a second look.', v, CTX),
        fail: tr("Found the {location} fugitive's story full of holes and harder to defend the more of it came out.", v, CTX),
      },
      {
        success: tr('Held the {location} crowd off long enough for the magistrate to come and the truth to matter.', v, CTX),
        fail: tr('Got the fugitive out of {location} a step ahead of the mob, the rights and wrongs of it left in the dust behind.', v, CTX),
      },
    ],
  },
  // Coaxing a seized clockwork puppet back to life.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Found a seized clockwork puppet in a shuttered {location} shop, its key still turning on nothing.', v, CTX),
        fail: tr('Pried at the {location} puppet too hard and felt a tooth snap somewhere deep in the works.', v, CTX),
      },
      {
        success: tr("Opened the {location} puppet's back panel and read the jam in the gears the way one reads a knot.", v, CTX),
        fail: tr('Lost a tiny pin out of the {location} puppet into the floorboards and spent an hour on hands and knees for nothing.', v, CTX),
      },
      {
        success: tr('Freed the seized {location} gear and reset the train of them one careful tooth at a time.', v, CTX),
        fail: tr('Forced the {location} mainspring back too far and felt it let go with a sound like a small heart breaking.', v, CTX),
      },
      {
        success: tr('Wound the {location} puppet and watched it bow and turn through a dance no one had seen in a generation.', v, CTX),
        fail: tr('Left the {location} puppet better than they found it but still silent, its last secret kept.', v, CTX),
      },
    ],
  },
  // Reading the land to find water in a drought.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Reached {location} in a drought, the wells gone to mud and the fields curling brown in the heat.', v, CTX),
        fail: tr('Found {location} already half-abandoned, the families gone ahead of the dust to wetter ground.', v, CTX),
      },
      {
        success: tr('Walked the dry {location} hills reading the lean of the trees and the green that clung to the low folds.', v, CTX),
        fail: tr('Dug where the {location} ground looked promising and turned up nothing but dry clay an arm deep.', v, CTX),
      },
      {
        success: tr('Followed the {location} green to a seep under a ledge and traced it back to the spring that fed it.', v, CTX),
        fail: tr('Found the {location} spring at last, choked under a fall of rock too deep to clear by one pair of hands.', v, CTX),
      },
      {
        success: tr('Opened the buried {location} spring and watched the first clear water reach the fields by evening.', v, CTX),
        fail: tr('Marked the {location} spring for the village to dig out together, the work past what one season could do alone.', v, CTX),
      },
    ],
  },
  // Cracking a coded message.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Came by a sealed message in {location} written in a hand that turned to nonsense the moment it was read.', v, CTX),
        fail: tr('Lost the {location} message to a gust off a bridge before more than a line of it could be copied down.', v, CTX),
      },
      {
        success: tr('Counted the letters of the {location} cipher until the same few shapes began to stand out from the rest.', v, CTX),
        fail: tr('Chased the wrong key through the {location} cipher for a day and built a sentence of pure gibberish.', v, CTX),
      },
      {
        success: tr('Cracked the {location} cipher on a guessed word and watched the rest of it fall open like a fan.', v, CTX),
        fail: tr('Got half the {location} message clear and stalled on a second layer hidden under the first.', v, CTX),
      },
      {
        success: tr('Read the {location} message whole at last, a warning a year old that someone had badly needed heard.', v, CTX),
        fail: tr('Left the {location} cipher beaten, certain now that it guarded something and no closer to what.', v, CTX),
      },
    ],
  },
  // Charting an unknown wanderer in the night sky.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Climbed above {location} on a clear cold night to chart a band of stars no almanac seemed to name.', v, CTX),
        fail: tr('Reached the {location} heights as the cloud rolled in, the sky shut for the whole of the long climb.', v, CTX),
      },
      {
        success: tr('Fixed the brightest {location} stars against the ridgeline and began to plot the rest between them.', v, CTX),
        fail: tr('Lost the count of the {location} stars to a long stretch of haze and had to start the chart over.', v, CTX),
      },
      {
        success: tr('Watched one {location} star creep against the others through the night, slow proof it was no star at all.', v, CTX),
        fail: tr('Ran out of dark over {location} with the strange light still unplaced, dawn washing the sky grey.', v, CTX),
      },
      {
        success: tr('Came down from {location} with a chart of a wanderer the almanacs had missed, and the date it would return.', v, CTX),
        fail: tr('Left {location} with a chart full of gaps, the sky keeping the better part of its secret for another night.', v, CTX),
      },
    ],
  },
  // Salvaging a flooded archive of scrolls.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Found a {location} archive ankle-deep after a flood, a hall of scrolls going to pulp by the hour.', v, CTX),
        fail: tr('Reached the {location} archive a day too late, the shelves already a ruin of ink-black water and rot.', v, CTX),
      },
      {
        success: tr('Carried the driest {location} scrolls to high ground first, working by feel for the ones still firm.', v, CTX),
        fail: tr('Grabbed at a {location} bundle that came apart in their hands, the writing already run to a grey smear.', v, CTX),
      },
      {
        success: tr('Laid the saved {location} scrolls out to dry leaf by leaf, weighting each corner against the curl.', v, CTX),
        fail: tr('Watched the {location} scrolls they had saved cockle and stick as they dried, half the words lost anyway.', v, CTX),
      },
      {
        success: tr('Walked out of the {location} archive with an armful of records that would have drowned by morning.', v, CTX),
        fail: tr('Saved what little of the {location} archive they could, and grieved the shelves the water had reached first.', v, CTX),
      },
    ],
  },
  // Finding a relic behind a frozen waterfall.
  {
    aspect: 'creativity',
    beats: [
      {
        success: tr('Found a frozen waterfall above {location} and a dark seam of cave behind the curtain of ice.', v, CTX),
        fail: tr('Reached the {location} falls as a thaw loosened the ice, the way behind it far too treacherous to chance.', v, CTX),
      },
      {
        success: tr('Cut hand-holds up the frozen {location} face and worked in behind the ice into still, cold air.', v, CTX),
        fail: tr('Slipped on the {location} ice halfway up and came down hard, the cave kept for a colder, harder day.', v, CTX),
      },
      {
        success: tr('Followed the {location} cave back to a chamber where the old falls had laid down a floor of clear, ribbed ice.', v, CTX),
        fail: tr('Found the {location} cave narrowing to a crawl that breathed cold and went nowhere a body could follow.', v, CTX),
      },
      {
        success: tr('Came out from behind the {location} ice with a relic the frozen falls had hidden since before the village stood.', v, CTX),
        fail: tr('Left the {location} ice cave empty-handed but for the memory of the light coming blue through the frozen falls.', v, CTX),
      },
    ],
  },
];

/** All authored story variants for a scene kind, with nouns interpolated. */
export const sceneStories = (kind: ManifestationSceneKind, vars: Vars): SceneStory[] => {
  switch (kind) {
    case 'combat':
      return combatStories(vars);
    case 'crafting':
      return craftingStories(vars);
    case 'art':
      return artStories(vars);
    case 'dialogue':
      return dialogueStories(vars);
    case 'encounter':
      return encounterStories(vars);
  }
};
