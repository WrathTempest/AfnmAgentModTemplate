import { SoulShardDelveConfig } from '../../types/soulShardDelve';
import { GameEvent } from '../../types';
import { bossStage } from './roomDefs/stageHelpers';
import { tr } from '../../util/translation';

import { domainOfTheWound } from '../locations/soulShard/domainOfTheWound';
import { famishedSpewer } from '../monsters/soulshard/wound/famishedSpewer';
import { raveningFury } from '../monsters/soulshard/wound/raveningFury';
import { engorgedAbyssal } from '../monsters/soulshard/wound/engorgedAbyssal';
import { theFirstShadow } from '../monsters/soulshard/wound/theFirstShadow';
import { everblack } from '../life/minorAspects/everblack';
import { ruGong } from '../characters/ruGong';
import { youngFirstDisciple } from '../characters/firstDisciple';
import { creatorEcho } from '../characters/creatorEcho';
import { prismaticChain } from '../techniques/origin/prismaticChain';
import { gaoyuPlateauName, shouPlainsName, spiritOreMineName } from '../locations/locationNames';
import { yinyingPillarInterior } from '../locations/sect/yinyingPillarInterior';

export const ruGongShardKey = 'ruGongShard';

// Pulling the first blood technique out and breaking the primordial beasts
const thresholdEvent1: GameEvent = {
  location: shouPlainsName,
  steps: [
    {
      kind: 'text',
      text: 'The air grows thick with the stench of blood and iron, and then you are somewhere else. A wide open world under a warm sun, with trees and mountains stretching out in all directions. Peaceful. Quiet. And then you turn.',
    },
    {
      kind: 'text',
      text: 'A field of corpses stretches out before you, people and animals alike torn to shreds amongst the remains of dozens of carts. A sea of blood, soaking into the ground. At its center sits a great coiled beast, many-headed and loathsome. In one head it holds a dangling half-person, periodically raising it to rip at it with slavering jaws.',
    },
    {
      kind: 'text',
      text: 'Then, you sense something. A dense knot of qi and power, blurring through the air towards you. Then it hits. Like a bolt from the heavens, a man slams into the beast and qi explodes from him, the detonation flattening the surrounding trees and sending the corpse-eater flying to crash through the forest in a great swathe of destruction.',
    },
    {
      kind: 'speech',
      character: ruGong.name,
      pose: 'shouting',
      nameOverride: tr('????'),
      text: `"Foul beast! You have devoured enough lives!" The man roars, throwing his arms wide as he bellows. "Die!"`,
    },
    {
      kind: 'text',
      text: 'Before you can blink, however, the creature is back. It slams into the man, sending them both crashing backwards. Another roar and the man retaliates, raw qi flashing from him in blasts that tear the ground to shreds and send the beast reeling. But after each strike the beast is back, with seeming unending fury.',
    },
    { kind: 'pose', character: ruGong.name, pose: 'weary' },
    {
      kind: 'text',
      text: 'Then something shifts. The qi twists in a new way, and the man falters. For a moment he just stands there, looking at his hands with eyes wide. Then he looks up, and you see something new in his eyes. Then an overwhelming wave of crimson energy bursts from his body. Springing forward, he throws his arm out and unleashes a torrent of blood-red qi that blows his limb apart and travels on to drill clear through the beast and annihalating its form into nothing but a shower of gore.',
    },
    {
      kind: 'text',
      text: 'The man roars in triumph, his shattered limb falling to the floor as the energy carries on further, earth and trees exploding into the air for miles as the force continues to travel.',
    },
    {
      kind: 'speech',
      character: ruGong.name,
      pose: 'weary',
      nameOverride: tr('????'),
      text: `"Death, to the primordials." He groans, before dropping to one knee and clutching his ruined shoulder. Then, more crimson light pours from the shattered stump and his arm reforms, good as new.`,
    },
    {
      kind: 'speech',
      character: ruGong.name,
      nameOverride: tr('????'),
      text: `"What in the damned hells was that." He says, holding up his hands. "A new technique? It felt... right. I-"`,
    },
    {
      kind: 'text',
      text: 'Before he can say any more, the vision shifts, and then dissolves into nothing.',
    },
  ],
};

// First Disciple
const thresholdEvent2: GameEvent = {
  location: gaoyuPlateauName,
  steps: [
    {
      kind: 'text',
      text: 'The air grows thick with the stench of blood and iron, and then you are somewhere else. Stone buildings surround you, forming a tight alley leading to a sheer edge. Out beyond you see the world stretching away further than the eye can see, starting from far beneath you. Whatever this place is, it is high above the ground.',
    },
    {
      kind: 'text',
      text: 'At the edge of the precipice stand two men, looking out over the world. One is broad shouldered and muscled, while the other is young and slender, with long hair and a handsome face.',
    },
    { kind: 'setMultiCharacter', left: [youngFirstDisciple.name], right: [ruGong.name] },
    {
      kind: 'speech',
      character: youngFirstDisciple.name,
      pose: 'worried',
      nameOverride: tr('????'),
      text: `"Master, I don't understand. What do you mean, broken?" Says the younger man.`,
    },
    {
      kind: 'speech',
      character: ruGong.name,
      pose: 'weary',
      nameOverride: tr('????'),
      text: `"Broken. Shattered. Abandoned. This existence, clinging to life on the fringes, hoping we can avoid the gaze of the primordials for one more day. It's wrong."`,
    },
    {
      kind: 'speech',
      character: youngFirstDisciple.name,
      pose: 'worried',
      nameOverride: tr('????'),
      text: `"Wrong? But it's how its always been, hasn't it? I don't see any other way."`,
    },
    {
      kind: 'speech',
      character: ruGong.name,
      pose: 'shrugging',
      nameOverride: tr('????'),
      text: `The older man shrugs. "I feel it. Ever since I awakened this... blood art. I feel like something's changed. Like I've been given a glimpse of how things should be. And the path to get us there."`,
    },
    {
      kind: 'speech',
      character: ruGong.name,
      nameOverride: tr('????'),
      text: `"Listen. The throne of the heavens is empty. What caused it to be vacant? It does not matter. What matters is that it is empty. And the void leaves us, leaves the world vulnerable."`,
    },
    {
      kind: 'speech',
      character: ruGong.name,
      pose: 'shouting',
      nameOverride: tr('????'),
      text: `He lifts a hand to the horizon, crimson energy swirling around it. "We have one goal. To fill it. Crush the primordials. Crush the falling stars. Crush anything that might threaten our rise."`,
    },
    {
      kind: 'speech',
      character: youngFirstDisciple.name,
      nameOverride: tr('????'),
      text: `"Master, I want to follow you, but I must admit that this one does not understand. How can we fill this... throne?"`,
    },
    {
      kind: 'speech',
      character: ruGong.name,
      pose: 'shrugging',
      nameOverride: tr('????'),
      text: `"That, my disciple, I do not know. It is a journey we will need to discover together. But I have a feeling that this blood art is the key. It is the first step on the path to ascension."`,
    },
    {
      kind: 'speech',
      character: youngFirstDisciple.name,
      pose: 'bowing',
      nameOverride: tr('????'),
      text: `"I will take your teachings to heart, master. I will follow you to the ends of the earth if I must."`,
    },
    {
      kind: 'speech',
      character: ruGong.name,
      pose: 'smiling',
      nameOverride: tr('????'),
      text: `"Ha!" The older man chuckles, slappping the shoulder of the younger. "I'm sure you will, my disciple. But for now, we have work to do."`,
    },
    { kind: 'clearCharacter' },
    {
      kind: 'text',
      text: 'Before he can say any more, the vision shifts, and then dissolves into nothing.',
    },
  ],
};

// Discovery of the failing soul pillar
const thresholdEvent3: GameEvent = {
  location: spiritOreMineName,
  steps: [
    {
      kind: 'text',
      text: 'The air grows thick with the stench of blood and iron, and then you are somewhere else. In the darkness, deep below the earth. Before you rises the gleaming surface of the pillar you entered to arrive in this shard. But this version is simpler. Older. Cleaner, devoid of the black corruption that so marrs it now. And standing before it is the powerful figure of a man, his hand on the jade surface.',
    },
    { kind: 'setMultiCharacter', left: [ruGong.name], right: [youngFirstDisciple.name] },
    {
      kind: 'speech',
      character: ruGong.name,
      nameOverride: tr('????'),
      text: `"I knew it. I knew it was wrong. It broke. Creator..."`,
    },
    {
      kind: 'speech',
      character: youngFirstDisciple.name,
      pose: 'worried',
      nameOverride: tr('????'),
      text: `"Master, the fissure."`,
    },
    {
      kind: 'speech',
      character: ruGong.name,
      pose: 'weary',
      nameOverride: tr('????'),
      text: `"Exactly as I feared. The pillar is failing. No wonder none can pass the seventh wall, there is no guard against the firmament."`,
    },
    {
      kind: 'text',
      text: 'Stepping forward, he strokes a hand along the surface of the pillar, stopping at the fissure and tracing it with his fingers.',
    },
    {
      kind: 'speech',
      character: ruGong.name,
      nameOverride: tr('????'),
      text: `"I... I can feel it resonating. With my own pillar." Turning he looks at the younger man by his side. "And yours? How close are we?"`,
    },
    {
      kind: 'speech',
      character: youngFirstDisciple.name,
      pose: 'worried',
      nameOverride: tr('????'),
      text: `"It's strong, Master. But I still feel so far from it. Like theres still a gulf between us greater than I can ever cross."`,
    },
    {
      kind: 'speech',
      character: ruGong.name,
      nameOverride: tr('????'),
      text: `"Hmph. I thought so. But you are still early, my disciple. Your substrate hasn't yet reached the point we need. It will take time."`,
    },
    {
      kind: 'speech',
      character: youngFirstDisciple.name,
      pose: 'worried',
      nameOverride: tr('????'),
      text: `"But do we have time? Do we even have enough primordials? We've hunted them to... Do you think it's time to-"`,
    },
    {
      kind: 'speech',
      character: ruGong.name,
      pose: 'shouting',
      nameOverride: tr('????'),
      text: `The man spins with a roar. "Enough! I told you never to bring that up again! We did not do all this to turn on our fellow man, it is beneath you to even suggest such a thing."`,
    },
    {
      kind: 'speech',
      character: youngFirstDisciple.name,
      pose: 'bowing',
      nameOverride: tr('????'),
      text: `The younger man immediately bows his head. "My apologies, Master. I was just worried about your, no our, future. It feels like time is running out."`,
    },
    {
      kind: 'speech',
      character: ruGong.name,
      pose: 'weary',
      nameOverride: tr('????'),
      text: `"Time is always running out. That's what time does, it has no need to wait for our petty concerns. But we will complete our work regardless. That is what we do." He turns, and runs a hand along the pillar again. "Besides, I feel we are closer than you think. Now come, you must familiarise yourself with its resonance. We have much work to do."`,
    },
    { kind: 'clearCharacter' },
    {
      kind: 'text',
      text: 'Before he can say any more, the vision shifts, and then dissolves into nothing.',
    },
  ],
};

// Communion with the creator
const thresholdEvent4: GameEvent = {
  location: yinyingPillarInterior.name,
  steps: [
    {
      kind: 'text',
      text: 'The air grows thick with the stench of blood and iron, and then you are somewhere else. A strange, shimmering void of nothing and infinite everything at the same time. The hulking figure of a man is there, but so is something else. A shimmering form, indistinct and blurry, but radiating immense power.',
    },
    { kind: 'setMultiCharacter', left: [creatorEcho.name], right: [ruGong.name] },
    {
      kind: 'speech',
      character: creatorEcho.name,
      text: `"The first arrives. You who carry a spark of the origin, you have shown your worth."`,
    },
    {
      kind: 'speech',
      character: ruGong.name,
      nameOverride: tr('????'),
      text: `"I know who you are. I have been looking for you, to fix the mess you created."`,
    },
    {
      kind: 'speech',
      character: creatorEcho.name,
      text: `"I am nothing but an echo of an echo. Memory of a memory. What remains when all else is scattered. I guarded. I failed. I wait..."`,
    },
    {
      kind: 'speech',
      character: ruGong.name,
      pose: 'shouting',
      nameOverride: tr('????'),
      text: `"Enough of the riddles, <i>echo</i>. I have come to demand you fix this. Fix the pillar, fix the world, fix everything."`,
    },
    {
      kind: 'speech',
      character: creatorEcho.name,
      text: `"I cannot. I am powerless. I can only guide, and shape, and wait."`,
    },
    {
      kind: 'speech',
      character: ruGong.name,
      nameOverride: tr('????'),
      text: `"Then guide. Shape. Do something."`,
    },
    {
      kind: 'speech',
      character: creatorEcho.name,
      text: `"You are already on the path, what more do you seek?"`,
    },
    {
      kind: 'speech',
      character: ruGong.name,
      pose: 'shouting',
      nameOverride: tr('????'),
      text: `"Damn the path! You should know as well as I do that if I go through with it I'll be tearing apart my soul. That can't be the right path. There has to be another way."`,
    },
    {
      kind: 'speech',
      character: creatorEcho.name,
      pose: 'stern',
      text: `"It is <i>the</i> path. There is no other. But you are just the first step along it, not the end. More must come, to unite what you have undertaken. Many must join in the work before it is complete."`,
    },
    {
      kind: 'speech',
      character: ruGong.name,
      pose: 'shouting',
      nameOverride: tr('????'),
      text: `"Just a step. You damned spirit, if not me, who else? How long must the world suffer to fix your mistakes? What I had to do, to keep the world from falling apart." He looks down at his hands. "Damn you. At least tell me if my disciple is on the right path."`,
    },
    {
      kind: 'speech',
      character: creatorEcho.name,
      pose: 'stern',
      text: `"It is <i>the</i> path. The destination is all that matters. Who reaches it first is irrelevant. Stay strong, ascender. The world needs you."`,
    },
    { kind: 'setCharacter', character: ruGong.name },
    {
      kind: 'text',
      text: "Then the shadow dissolves completely, and in its place two objects hover in the air. A crystal that pulses with pure qither, and what appears to be a jade slip inscribed with a technique unlike any you've seen before.",
    },
    {
      kind: 'speech',
      character: ruGong.name,
      pose: 'examining',
      nameOverride: tr('????'),
      text: `"Damn spirits." He growls, snatching the crystal and slip. Lifting it, he reads for a moment before grunting. "Even its own gift is a riddle. This is nonsense. Only a single part even works. Damn it, what a waste." He tosses the slip aside, turning to leave the tower.`,
    },
    {
      kind: 'text',
      text: 'As he turns, the world swims and dissolves, and you find yourself back in the shard. But something clinks against your foot, the jade slip he discarded back in the vision.',
    },
    {
      kind: 'unlockTechnique',
      technique: prismaticChain.name,
    },
    {
      kind: 'text',
      text: 'Turning, you push back into the shard.',
    },
  ],
};

export const ruGongShardConfig: SoulShardDelveConfig = {
  key: ruGongShardKey,
  location: domainOfTheWound.name,
  thresholdEvents: [thresholdEvent1, thresholdEvent2, thresholdEvent3, thresholdEvent4],
  rechargeMonths: 12,
  monsters: {
    mob: [famishedSpewer, raveningFury],
    elite: [engorgedAbyssal],
    boss: [theFirstShadow],
  },
  boss: {
    name: 'The First Shadow',
    displayName: tr('The First Shadow', {}, 'delveRoom'),
    description: 'Defeat the bound remnant of the First Ascender within this shard.',
    stages: [bossStage()],
  },
  intensityRewards: [
    {
      intensity: 40,
      minorAspectId: everblack.id,
    },
    {
      intensity: 80,
      physicalStat: 'digestion',
      amount: 2,
    },
    {
      intensity: 120,
      physicalStat: 'flesh',
      amount: 2,
    },
    {
      intensity: 160,
      physicalStat: 'muscles',
      amount: 2,
    },
  ],
};
