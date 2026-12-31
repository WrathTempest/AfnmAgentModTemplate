import { SoulShardDelveConfig } from '../../types/soulShardDelve';
import { GameEvent } from '../../types';
import { cinderMote } from '../monsters/soulshard/cinderMote';
import { halfWing } from '../monsters/soulshard/halfWing';
import { falteringBifang } from '../monsters/soulshard/falteringBifang';
import { theLonelyPair } from '../monsters/soulshard/theLonelyPair';
import { bossStage } from './roomDefs/stageHelpers';
import { tr } from '../../util/translation';

import { domainOfCinders } from '../locations/soulShard/domainOfCinders';
import { emberdrift } from '../life/minorAspects/emberdrift';
import { feedTheFlame } from '../techniques/none/delve/feedTheFlame';
import { twinPulse } from '../techniques/none/delve/twinPulse';
import { sharedSpark } from '../techniques/none/delve/sharedSpark';
import { cinderCrane } from '../items/artefacts/cinderCrane';

import { yingMeihua } from '../characters/yingMeihua';
import { theCinderbond } from '../characters/theCinderbond';
import { genericFemaleCultivator } from '../characters/genericFemaleCultivator';
import { innerMaleSectDiscipleActor } from '../sect/sectEventDiscipleActors';

import {
  feitengLakeName,
  fifthMountainName,
  sixthMountainName,
  theAscentName,
} from '../locations/locationNames';
import { genericWoman7 } from '../characters/genericWoman7';

export const cinderbondPairWitnessed = 'cinderbondPairWitnessed';

// The shard belongs to the Cinderbond, a first-generation Nine Mountain disciple who
// bonded a single Bifang crane as a paired soul-circuit and whose name was lost. She
// stays unnamed across these memories. Ying Meihua, her master, appears in events 2 and 3
// but is never named in the player-facing text either; the narration refers to her only by
// what the player can see her doing.

// ─── Threshold Event 1: The Hatchling Hunt ────────────────────────────────
// Outer-disciple-era. An adult Bifang is already killed. The young Cinderbond is sent
// up the cliff to find the nest, finds the chick alive under an overhang, keeps it from
// the cohort, and the senior disciple leading the hunt grants it to her. The bond
// starts. Ying Meihua first appears in event 2.
const thresholdEvent1: GameEvent = {
  location: theAscentName,
  steps: [
    {
      kind: 'text',
      text: 'The Domain disappears around you. One moment you are standing in the heat and drifting ash, the next you are on the side of a mountain under a clear blue sky. Loose scree slides under your boots, and the air smells of scorched feathers and blood.',
    },
    {
      kind: 'text',
      text: 'Below you, on a wide ledge, lies the body of a full-grown Bifang. It is huge. Its long neck is folded back over its burned chest, and one wing is thrown out across the rock, still smoking at the tips. Blue fire still runs along its spine and is getting dimmer. A dozen cultivators in rough hide and grey sashes work along its sides, cutting out cores and feathers and packing them into oiled cloth.',
    },
    {
      kind: 'text',
      text: 'A woman stands at the front of the ledge with her back to the body, watching the slope above. She is a few years older than the rest, and the others bring the cut cores and feathers to her before they pack them away. Off to one side, a young disciple crouches at the base of the cliff. She is young, her grey sash too big for her and tied twice at the waist. She is staring up at a crack in the rock face above the ledge.',
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      nameOverride: tr('Senior Disciple', {}, 'characterName'),
      text: `The senior disciple looks up the cliff where the girl is staring. She walks over, puts a hand on the girl's shoulder, and points at the crack. "You see it too. That one was nesting up here. Go up and look. If there is a chick, come tell me first."`,
    },
    {
      kind: 'text',
      text: 'The girl climbs the rock with her fingers and toes, using cracks just wide enough to hold her. You climb up beside her. The wind gets stronger as she climbs. At the top, the crack opens into a shallow cave under an overhang, its floor covered with burnt branches and broken eggshells.',
    },
    {
      kind: 'text',
      text: 'At the back of the cave, a single chick presses itself against the stone where the overhang meets the floor. It is the size of a cat, its down wet and patchy, with a thin blue flame along its back that drops to embers each time it breathes. One wing is crooked at its side. It opens its beak at the girl and makes a thin, cracked sound.',
    },
    {
      kind: 'speech',
      character: theCinderbond.name,
      pose: 'worried',
      nameOverride: tr('????'),
      text: `The girl kneels down an arm's length away and stops moving. "Easy." She puts her knife down on the stone, works her sash loose, holds it open, and moves it slowly toward the shaking bird. "Come here. I have you."`,
    },
    {
      kind: 'text',
      text: 'After a while the chick lets her wrap the cloth around it and hold it against her chest. She climbs back down one-handed with the bundle under her arm and drops the last part onto the ledge. The other cultivators stop cutting to look at her.',
    },
    {
      kind: 'setMultiCharacter',
      left: [innerMaleSectDiscipleActor],
      right: [theCinderbond.name, genericFemaleCultivator.name],
    },
    {
      kind: 'speech',
      character: innerMaleSectDiscipleActor,
      nameOverride: tr('Cohort Hunter', {}, 'characterName'),
      text: `A big man with a wet skinning knife steps in front of her and looks at the bundle. "It lived? Good. Hand it here." He wipes the blade on his thigh. "A live Bifang chick is worth more than that whole body. The cores alone feed the cohort all winter."`,
    },
    {
      kind: 'speech',
      character: theCinderbond.name,
      pose: 'worried',
      nameOverride: tr('????'),
      text: `The girl turns her shoulder to him and grips the bundle tighter. The chick shifts against her and goes quiet. "It climbed into my arms. It stays with me."`,
    },
    {
      kind: 'text',
      text: "The man's face goes hard and he steps after her with the knife still in his hand. The senior disciple crosses the ledge and stands between them. He stops and lowers the blade.",
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'examining',
      nameOverride: tr('Senior Disciple', {}, 'characterName'),
      text: `The senior disciple folds back a corner of the cloth with one finger. The chick's flame flares against her hand and she keeps it there. "You went up after it, and it crawled into your arms on its own." She folds the cloth back and looks at the girl. "That is a bond now, between you and the bird. Feed it and raise it well."`,
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'shouting',
      nameOverride: tr('Senior Disciple', {}, 'characterName'),
      text: `She raises her voice for the whole ledge. "The rest of you bring down cores and feathers. She is bringing one down alive." A few of the cultivators look over at the girl and her bundle.`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: 'The girl pulls the cloth back over the chick and holds it against her cheek. The blue flame along its back drops low. The other cultivators go back to the body. The mountainside fades out, and the heat of the Domain comes back around you.',
    },
  ],
};

// ─── Threshold Event 2: The Ninth ──────────────────────────────────────────
// The cohort holds a defensive arc on the ninth and highest peak while Ying Meihua
// breaks a beast tide alone. The Cinderbond and her grown crane fight in the line,
// the bond in motion, and she watches the rising progenitor with reverence.
const thresholdEvent2: GameEvent = {
  location: fifthMountainName,
  steps: [
    {
      kind: 'text',
      text: 'The Domain falls away around you again, and you are standing on the bare top of a high peak, the rock beneath your feet cracked and blackened with the signs of qi-combat. Clouds sit thick against the slope below you, snow sits behind the boulders, and the wind is strong enough to lean on.',
    },
    {
      kind: 'text',
      text: 'A line of cultivators is strung across the peak\'s saddle in a shallow arc, forty or so of them, with shields, spears, and bare fists. Below them the slope is full of beasts. They come up toward you, fanged and horned and scaled, climbing over their own dead to reach the line. Their roar comes up the slope, and the cultivators hold their ground.',
    },
    {
      kind: 'text',
      text: 'Near the middle of the arc, a woman stands with a large bird beside her. What was once a chick has grown into a full Bifang that stands taller than she does, its neck up and its wings half open, blue fire along every feather and coming off the wingtips, hot enough to melt the snow around its feet. She keeps one hand in the feathers of its chest, and when she turns her head, the bird turns too. You can feel its heat from across the saddle.',
    },
    {
      kind: 'text',
      text: 'At the end of the arc, one cultivator steps out and starts down the slope toward the beasts. The others stay where they are and watch her go. She meets the first beasts head-on as they come up at her. She catches a horned one under the jaw and its skull breaks apart. Gold light bursts from her fist and throws three more off the slope. She keeps pushing down the slope, straight into them. Every hit is hard enough to feel through your boots, and dead beasts pile up around her on the rock.',
    },
    {
      kind: 'speech',
      character: yingMeihua.name,
      pose: 'shouting',
      nameOverride: tr('????'),
      text: `"Hold the arc!" she shouts back up the slope, her eyes still on the beasts, driving an elbow into the ribs of a charging cat the size of a horse. "They all stop here. Watch your footing and watch each other."`,
    },
    {
      kind: 'text',
      text: "Back in the line, the woman lifts her hand off the bird's chest and points down the slope. The Bifang flies up, folds its wings, and drops onto a group of beasts that have broken toward the arc. Fire rolls off the rock and the heat reaches the line and dries the sweat on your face. The woman stays with it on the ground, cutting down whatever it scatters. The two of them work the same stretch of slope together.",
    },
    {
      kind: 'speech',
      character: genericWoman7.name,
      nameOverride: tr('????'),
      text: `She flicks her wrist and the Bifang drops back to her side, and she watches the slope below. Gold light keeps bursting out of the beasts down there, and every burst leaves more of them dead on the rock. "Look at her," she says, half to the bird and half to herself. "They break the moment they reach her."`,
    },
    {
      kind: 'text',
      text: 'Down the slope, she stops in the thickest of the beasts and plants her feet. The gold light pulls in tight around both her fists, the air bending with it, and she drives them down into the ground. The rock jumps under everyone on the peak. A blast of force tears down the mountainside. The front half of the beasts is thrown into the cloud below, and the rest turn and run.',
    },
    {
      kind: 'text',
      text: 'She climbs back up to the arc, breathing hard, gold light still coming off her knuckles. With a smile, she walks down the line, stopping before each cultivator to offer a word or direct some guidance. Eventually, she stops in front of the woman and the Bifang and looks the bird over from beak to feet.',
    },
    {
      kind: 'speech',
      character: yingMeihua.name,
      pose: 'smiling',
      nameOverride: tr('????'),
      text: `"You have gone further with these beasts than I have," she says. "A live one, fighting at your side." She lays her hand on the bird's chest next to the woman's. "Keep it close."`,
    },
    {
      kind: 'text',
      text: 'The woman keeps her hand on the warm feathers, and the Bifang lowers its head against her hair. Below them, the last of the beasts scatter into the cloud. The peak and the arc fade out, and the heat of the Domain comes back around you.',
    },
  ],
};

// ─── Threshold Event 3: The Witnessing ─────────────────────────────────────
// Ying Meihua's ascension, witnessed by the gathered cohort. She charges the
// Cinderbond to live the bond and warns her to climb with empty hands when her own
// time comes. The end of the founder's era.
const thresholdEvent3: GameEvent = {
  location: sixthMountainName,
  steps: [
    {
      kind: 'text',
      text: 'The Domain fades around you once more, and you are standing on a wide stone terrace cut into the side of a mountain. It is early morning, cold and grey. Mist sits in the valley far below, and the nine peaks are still dark in the early light. The air on the terrace is thick and hard to breathe, packed with built-up qi. Cultivators line the terrace in a wide ring, dozens of them, all silent, all facing the centre.',
    },
    {
      kind: 'text',
      text: "A woman sits cross-legged at the centre of the terrace on the bare stone, in plain grey robes, her hands open on her knees, her breathing slow and even. The air above her bends and folds into a column that goes straight up out of sight. Near the front of the ring, the woman with the Bifang stands and watches her, the bird's fire low at her side.",
    },
    {
      kind: 'speech',
      character: yingMeihua.name,
      nameOverride: tr('????'),
      text: `The woman at the centre opens her eyes and looks slowly around the ring. "I will keep this short." A few of the cultivators laugh, then go quiet. "You all know what this is. I have taken this as far as I can take it, and it is time for me to go up."`,
    },
    {
      kind: 'speech',
      character: yingMeihua.name,
      pose: 'smiling',
      nameOverride: tr('????'),
      text: `She stands up. "I taught you what I knew. I built what I could and left it for you. The mountains are yours now, and the methods are yours. Argue over them, change them, make them better than I did." She turns in a slow circle, looking around the ring. "That is all I wanted. Get on with it."`,
    },
    {
      kind: 'speech',
      character: theCinderbond.name,
      nameOverride: tr('????'),
      text: `The woman steps forward out of the ring, the Bifang walking at her shoulder. "Master." Her voice catches, and she steadies it. "Stay. One more year. We still have so much to learn from you."`,
    },
    {
      kind: 'speech',
      character: yingMeihua.name,
      pose: 'smiling',
      nameOverride: tr('????'),
      text: `The woman at the centre crosses to her and takes her by the back of the neck, pulling their heads close. "You stand on your own better than any of them." She looks past the woman to the bird and rests her other hand on its beak. "I always wanted what the two of you have. Use it. Have a long life with it down here."`,
    },
    {
      kind: 'text',
      text: 'She lets go of the woman, walks back to the centre, and sits down on the bare stone with her hands open on her knees. The air above her compresses, folding down into a hard column of gold so dense it bows the stone beneath her. The terrace starts to hum, low, and the sound comes up through the rock into your feet.',
    },
    {
      kind: 'text',
      text: 'The column brightens until it is hard to look at. It throws off slow waves of pressure, one after another, and each one rolls across the terrace and pushes the ring of cultivators back a step. You feel each wave land in your chest. The stone under her sinks and cracks in a ring around her. She stays where she is, her face still, her hands open on her knees.',
    },
    {
      kind: 'text',
      text: 'A line of gold tears open in the air above her and widens. For one moment, before the light gets too strong to look at, you see through it. A breathtaking vista of islands hanging in open sky, and golden dragon-wyrms moving through the clouds between them. Then the brightness floods the gap and takes the sight of it away. The pull of the opening drags at the whole terrace, at the grit on the stone and at the front of your robes.',
    },
    {
      kind: 'text',
      text: 'The light around her swells until you have to shut your eyes against it, and even through your eyelids it burns gold. You feel two forces working against each other, one dragging up and one pressing down, through the stone and the air and your own chest. Then it breaks, and all of it is gone at once.',
    },
    {
      kind: 'text',
      text: 'When you open your eyes, the centre of the terrace is empty. The cold morning air moves over the bare stone again. Where she sat, the rock is fused smooth and stained gold, sunk into a shallow bowl. The colour goes deep into the rock, dim now.',
    },
    {
      kind: 'text',
      text: "The ring of cultivators breathes out together and kneels down on the cold stone, one by one. The woman stays on her feet, at the front of the ring with her hand in the Bifang's feathers, looking at the gold mark on the empty centre of the terrace. The bird lowers its burning head against her side. The terrace and the ring and the gold mark fade out, and the heat of the Domain comes back around you.",
    },
  ],
};

// ─── Threshold Event 4: The Pair ───────────────────────────────────────────
// Centuries on, the Cinderbond attempts her breakthrough beyond Life Flourishing,
// trying to fold her aged crane down into her own soul so the pair will stay together.
// The firmament carries her soul up and leaves the bird behind, tearing the pair apart
// along the soul-circuit and shattering her into this shard. The crane falls into the
// water of the hollow and burns on, its heat boiling the lake the player one day swims
// to reach the corpse. Sets cinderbondPairWitnessed.
const thresholdEvent4: GameEvent = {
  location: feitengLakeName,
  steps: [
    {
      kind: 'text',
      text: 'The Domain breaks apart around you, and you are standing at the bottom of a deep stone hollow, far under the open sky. Black water sits flat and still across the floor, and a low shelf of dry rock rises clear of it at the centre, with a circle of worn silver rings cut into the shelf. It is silent down here, and the air is cold and heavy.',
    },
    {
      kind: 'text',
      text: 'A woman kneels on the dry shelf at the centre, old now. Her face is youthful, but her eyes are weary, and the power built up inside her presses out on the stone from every side. The Bifang lies curled around her, old too, its fire burned down to a dim red along its spine, its head resting across her knees. One of its eyes has clouded over. She moves her fingers slowly through the feathers at its throat.',
    },
    {
      kind: 'speech',
      character: theCinderbond.name,
      pose: 'sad',
      nameOverride: tr('????'),
      text: `"I have outlived all of it," she says into the feathers, her voice cracked and low. "My cohort. My master. Every disciple I took in. All of them are gone now." She lifts the bird's clouded head in both hands and looks into its face. "I keep you. The firmament wants me up, so we go up, and you come with me. We stay together."`,
    },
    {
      kind: 'text',
      text: 'She bows her head over the bird, and the silver rings light up one after another toward the two of them. The power coming off her builds until the air around her shakes. Then a weight presses down from above, heavy enough that you feel it through the stone where you stand.',
    },
    {
      kind: 'text',
      text: "She pulls the Bifang hard against her chest and wraps both arms around it. For a moment it works. The bird's red fire flares back to bright blue, and the two of them lift off the shelf together in a single burning light.",
    },
    {
      kind: 'text',
      text: 'Then the full weight comes down. It forces the bird back out of her arms and drags the two of them apart along the burning light that joins them. Her grip on the bird goes white, and the fire between them turns from blue to red.',
    },
    {
      kind: 'speech',
      character: theCinderbond.name,
      pose: 'worried',
      nameOverride: tr('????'),
      text: `"Together." She drags the bird back against her chest and locks both arms around it, her whole body shaking. "I am not letting go of you." Blood runs from the corners of her eyes, and she throws her head back and screams. "TOGETHER, OR NOT AT ALL!"`,
    },
    {
      kind: 'text',
      text: 'The full weight drives down into her until she breaks open. A tear splits across her, deeper than flesh, and through it you see the fire and the light that joined her to the bird coming apart. Then she breaks. Shards of otherness burst out in every direction, through the walls of the hollow and out into the dark.',
    },
    {
      kind: 'text',
      text: 'The Bifang is suddenly alone. The bird drops out of the burning light, crashes across the shelf, and falls into the black water at its edge. Its fire keeps burning around a body that has gone still. Where it touches the cold water, the water boils and steams.',
    },
    {
      kind: 'flag',
      flag: cinderbondPairWitnessed,
      value: '1',
      global: true,
    },
    {
      kind: 'text',
      text: 'Then, as abruptly as it started, the vision ends. The hollow and the lake and the burning bird fade out, and the heat of the Domain comes back around you.',
    },
    {
      kind: 'text',
      text: 'Out of that heat, close to your hands, something gathers and takes shape. A small crane, no bigger than your two cupped palms, blue fire running down every feather. It folds its wings, settles against you, and holds.',
    },
    {
      kind: 'addItem',
      item: { name: cinderCrane.name },
      amount: '1',
    },
    {
      kind: 'text',
      text: 'The Domain settles around you, hotter than before, and the small crane stays at your shoulder. The last of the pair you watched come apart.',
    },
  ],
};

export const bifangShardConfig: SoulShardDelveConfig = {
  key: 'bifangShard',
  location: domainOfCinders.name,
  thresholdEvents: [thresholdEvent1, thresholdEvent2, thresholdEvent3, thresholdEvent4],
  rechargeMonths: 6,
  monsters: {
    mob: [cinderMote, halfWing],
    elite: [falteringBifang],
    boss: [theLonelyPair],
  },
  boss: {
    name: 'LonelyPair',
    displayName: tr('Lonely Pair', {}, 'delveRoom'),
    description: 'Defeat the original consciousness bound within this shard.',
    stages: [bossStage()],
  },
  intensityRewards: [
    {
      intensity: 40,
      minorAspectId: emberdrift.id,
    },
    {
      intensity: 80,
      unlockTechnique: feedTheFlame.name,
    },
    {
      intensity: 120,
      unlockTechnique: twinPulse.name,
    },
    {
      intensity: 160,
      unlockTechnique: sharedSpark.name,
    },
  ],
};
