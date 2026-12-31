import { MineChamber } from '../../types/mine';

import spiritStoneMine from '../../assets/screens/mine/spiritStoneMine.png';
import qiIcon from '../../assets/screens/mine/qiPool.png';
import shardMineIcon from '../../assets/screens/mine/shardMine.png';
import pillCacheIcon from '../../assets/screens/mine/pillCache.png';
import pillarFragmentIcon from '../../assets/screens/mine/resonatingSilverTrove.png';
import copperMineIcon from '../../assets/screens/mine/copperMine.png';
import pillarIcon from '../../assets/screens/mine/pillar.png';

import { rarities, Rarity } from '../../types/rarity';
import { getRealmQi } from '../../util/getMaxQi';
import { shardsV } from '../items/technique/shard';
import { ancientHealingPillMap } from '../items/pills/combatPills/healingPill';
import { ancientFlaringPillMap } from '../items/pills/combatPills/flaringPill';
import { ancientRegenPillMap } from '../items/pills/combatPills/regenPill';
import { ancientPulseHealPillMap } from '../items/pills/combatPills/pulseHealPill';
import { getNumericReward } from '../../util/getNumericReward';
import { ancientBarrierPillMap } from '../items/pills/combatPills/barrierPill';
import { pillarGolem } from '../monsters/mine/pillarGolem';
import { mineEnchantments } from '../enchantment/mine/mineEnchantments';
import { enchantmentToItemName } from '../items/enchantment/enchantments';
import { shadowedViridium } from '../items/material/shadowedViridium';
import { orichalcumShard } from '../items/material/orichalcumShard';
import { shadowAbyssal } from '../monsters/mine/shadowAbyssal';
import furyLairIcon from '../../assets/screens/mine/furyLair.png';
import equipmentCacheIcon from '../../assets/screens/mine/equipmentCache.png';
import { darkCrossPlates } from '../items/clothing/darkCrossPlate';
import { shadowTaintedPlates } from '../items/clothing/shadowTaintedPlate';
import { twistedFans } from '../items/artefacts/twistedFan';
import { sappingNeedles } from '../items/artefacts/sappingNeedle';
import { darkRageTalismans } from '../items/talisman/darkRageTalisman';
import { writhingCloakTalismans } from '../items/talisman/writhingCloakTalisman';
import { creatorEcho } from '../characters/creatorEcho';
import { yinyingQitherCliff, yinyingQitherVein } from '../locations/sect/yinyingMine';
import { yinyingPillarInterior } from '../locations/sect/yinyingPillarInterior';
import { yinyingPillarWall } from '../monsters/mine/yinyingPillarWall';
import { sixfoldResonanceStance } from '../techniques/origin/sixfoldResonanceStance';
import { creatorEchoV } from '../monsters/mine/creatorEcho';
import { originFragment } from '../items/pillarShards/pc/sources/originFragment';
import { minePillarCompleted, minePillarDiscovered } from '../quests/shadowsBeneath';

// content:
// Shadow techniques
// Shadow gear - dropped - high sickness

const oreDeposit: MineChamber = {
  kind: 'ore',
  ores: [
    { item: shadowedViridium.name, rarity: 'empowered' },
    { item: orichalcumShard.name, rarity: 'mundane' },
  ],
  quantity: 4,
  icon: copperMineIcon,
  name: 'Orichalcum Deposit',
  description: 'Contains mineable veins of Orichalcum',
  rarity: 'mundane',
  condition: '1',
};

const createQiPool = (qi: string, rarity: Rarity): MineChamber => {
  return {
    kind: 'event',
    event: [
      {
        kind: 'text',
        text: 'A shimmering pool of raw qi greets you in the small cavern at the end of the tunnels. Energy pulses off it in intoxicating waves, drawing you in to sit by its side. Crossing your legs, you breath deep and begin drawing the qi into your dantian.',
      },
      {
        kind: 'qi',
        amount: qi,
      },
      {
        kind: 'text',
        text: 'When the pool is finally depleted, you leave the barren chamber behind.',
      },
    ],
    icon: qiIcon,
    name: 'Unrefined Qi Pool',
    description: 'A pool of raw Qi that can be absorbed',
    rarity: rarity,
    condition: '1',
  };
};

const createSpiritStoneDeposit = (amount: string, rarity: Rarity): MineChamber => {
  return {
    kind: 'spiritStone',
    amount: amount,
    icon: spiritStoneMine,
    name: 'Unrefined Spirit Stone Deposit',
    description: 'Contains mineable veins of unrefined Spirit Stones',
    rarity: rarity,
    condition: '1',
  };
};

const shardDeposit: MineChamber = {
  kind: 'ore',
  ores: shardsV.map((e) => ({ item: e.name, rarity: 'mundane' })),
  quantity: 10,
  icon: shardMineIcon,
  name: 'Technique Shard Deposit',
  description: 'Contains mineable veins of assorted Technique Shards',
  rarity: 'empowered',
  condition: '1',
};

export const pillarFragmentChamber: MineChamber = {
  kind: 'event',
  event: [
    {
      kind: 'text',
      text: 'The smooth stone walls slowly give way to an unsettling, unnatural material. It seems to almost pulse around you, alive but not in a way that resonates with something deep within your soul. Wisps of shadow pull themselves from the walls, lazily curling down into settle in thick pools on the floor.',
    },
    {
      kind: 'text',
      text: 'Step after step takes you deeper within the strange place, until you suddenly freeze. Ahead of you stands a living, moving fragment of this stark and alien stone. Turning, it fixes you with a gaze that seems to pierce through you to your very soul.',
    },
    {
      kind: 'combat',
      enemies: [pillarGolem],
      victory: [
        {
          kind: 'text',
          text: 'Finally, the guardian crumbles into dust, the remains of which mingle with the pools of living shadow surrounding you. Moments later, it congeals into a shard of shadow-infused power. Reaching out, you claim it for your own.',
        },
        {
          kind: 'dropItem',
          items: mineEnchantments
            .filter((e) => e.realm === 'pillarCreation' && e.rarity !== 'transcendent')
            .map((e) => ({ item: { name: enchantmentToItemName(e) }, amount: '1' })),
          count: '1',
        },
        {
          kind: 'text',
          text: 'With the treasure in your grasp, you leave the chamber behind.',
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'You are forced to flee, unable to defeat the guardian.',
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
  icon: pillarFragmentIcon,
  name: 'Twisted Chamber',
  description:
    'A chamber of strange and twisted stone, from which oozes tendrils of the Yinying shadow',
  rarity: 'resplendent',
  condition: '1',
};

const abyssalPillCache: MineChamber = {
  kind: 'random',
  items: [
    { item: { name: ancientHealingPillMap.pillarCreation.name }, rarity: 'mundane' },
    { item: { name: ancientFlaringPillMap.pillarCreation.name }, rarity: 'mundane' },
    { item: { name: ancientRegenPillMap.pillarCreation.name }, rarity: 'mundane' },
    { item: { name: ancientPulseHealPillMap.pillarCreation.name }, rarity: 'mundane' },
    { item: { name: ancientBarrierPillMap.pillarCreation.name }, rarity: 'mundane' },
  ],
  intro:
    'Behind an ancient, sealed door lies a cache of shadow-infused pills, left untouched for centuries.',
  outro: 'With the cache emptied, you leave the chamber behind.',
  quantity: 3,
  icon: pillCacheIcon,
  name: 'Shadow Pill Cache',
  description: 'An ancient cache of shadow-infused pills',
  rarity: 'resplendent',
  condition: '1',
};

const corruptGearCache: MineChamber = {
  kind: 'random',
  items: [
    ...darkCrossPlates.map((e) => ({
      item: { name: e.name, hiddenPotential: rarities.indexOf(e.rarity) + 1 },
      rarity: e.rarity,
    })),
    ...shadowTaintedPlates.map((e) => ({
      item: { name: e.name, hiddenPotential: rarities.indexOf(e.rarity) + 1 },
      rarity: e.rarity,
    })),
    ...twistedFans.map((e) => ({
      item: { name: e.name, hiddenPotential: rarities.indexOf(e.rarity) + 1 },
      rarity: e.rarity,
    })),
    ...sappingNeedles.map((e) => ({
      item: { name: e.name, hiddenPotential: rarities.indexOf(e.rarity) + 1 },
      rarity: e.rarity,
    })),
    ...darkRageTalismans.map((e) => ({
      item: { name: e.name, hiddenPotential: rarities.indexOf(e.rarity) + 1 },
      rarity: e.rarity,
    })),
    ...writhingCloakTalismans.map((e) => ({
      item: { name: e.name, hiddenPotential: rarities.indexOf(e.rarity) + 1 },
      rarity: e.rarity,
    })),
  ],
  intro:
    'Eventually, the corridor opens out to a small cavern, and what looks to be the remains of a small armoury. The shadows lie heavy over every surface, their profane influence twisting the very air. With care, you begin to sift through the remains, looking for anything of value.',
  outro: 'With the armoury empty, you leave the chamber behind.',
  quantity: 1,
  icon: equipmentCacheIcon,
  name: 'Corrupt Equipment Cache',
  description: 'An ancient cache of shadow-corrupted equipment',
  rarity: 'resplendent',
  condition: '1',
};

const shadowAbyssalLair: MineChamber = {
  kind: 'event',
  event: [
    {
      kind: 'text',
      text: "The air grows unnaturally cold as you enter this vast chamber. Darkness here isn't merely the absence of light, it's a tangible force that seems to pulse with malevolent intelligence. Tendrils of void-black shadow writhe across the walls and ceiling, stretching out towards the thing hovering at the very center. An enormous entity hangs there, its form constantly fluctuating between solid and ethereal. Countless eyes form and dissolve across its surface, each fixing upon you with predatory hunger. As you step forward, the darkness around you thickens, and with a horrifying screech that tears at the fabric of reality itself the creature surges toward you.",
    },
    {
      kind: 'combat',
      enemies: [shadowAbyssal],
      victory: [
        {
          kind: 'text',
          text: 'The Shadow Abyssal writhes in agony as your final strike pierces through its core. Its form begins to collapse in on itself, creating a vortex of darkness that threatens to pull you in. With a deafening implosion, the creature disintegrates, leaving behind crystallized fragments of shadow essence and a heavy, oppressive silence.',
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: "The Shadow Abyssal's corruption seeps into your very core, your strength failing as darkness creeps across your vision. With your last remaining willpower, you tear yourself away from its grasp and stumble backward, fleeing the chamber as tendrils of shadow snap at your heels. You barely escape with your life.",
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
  icon: furyLairIcon,
  name: 'Shadow Abyssal Sanctum',
  description:
    'A nexus where the void bleeds into reality, domain of an ancient shadow entity that consumes light and life with equal hunger.',
  rarity: 'resplendent',
  condition: '1',
};

export const pillarRemains: MineChamber = {
  kind: 'event',
  event: [
    {
      kind: 'flag',
      flag: minePillarDiscovered,
      value: '1',
      global: true,
    },
    {
      kind: 'text',
      text: 'As you venture deeper into the darkest depths of the Yinying Mine, your surroundings gradually change. The rough-hewn tunnels give way to something different. The stone walls becoming smoother, more polished, with faint patterns etched into their surface that seem to shift when viewed from the corner of your eye.',
    },
    { kind: 'location', location: yinyingQitherVein.name },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm < pillarCreation',
          children: [
            {
              kind: 'text',
              text: "Then, you see it. A structure that shouldn't exist this deep in the earth, a towering wall of what appears to be milky jade, stretching endlessly upward into darkness and outward beyond the reach of your light. It seems to pulse with a faint, rhythmic glow that feels strangely familiar to your cultivator's senses. A glow that resonates with you deeply.",
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: "Then, you see it. A structure that shouldn't exist this deep in the earth, a towering wall of what appears to be milky jade, stretching endlessly upward into darkness and outward beyond the reach of your light. It seems to pulse with a faint, rhythmic glow that feels strangely familiar to your cultivator's senses. A glow that resonates with you deeply. Qither.",
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Touch the wall',
          children: [
            { kind: 'location', location: yinyingQitherCliff.name },
            {
              kind: 'text',
              text: 'You reach out to touch the surface, and your fingers sink slightly into it as if meeting resistance from something that is neither solid nor liquid. A tremor passes through the structure, and the glow intensifies, pulsing in time with your heartbeat. It feels... strange, like no formation or relic you have ever encountered. As if it is from an older time. A more fundamental place.',
            },
          ],
        },
        {
          text: 'Examine the wall more carefully',
          children: [
            { kind: 'location', location: yinyingQitherCliff.name },
            {
              kind: 'text',
              text: 'You study the surface more carefully, noticing that what appeared to be decorative patterns are actually intricate formations seemingly carved impossibly deep into the material. They seem to flow and shift, not with any movement, but as if the very reality around them is in flux.',
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: 'The longer you stand before this anomaly, the stronger the resonance grows within you. Something beyond calls to you, a siren song your soul sings out to be united with. The barrier seems to respond in kind, pulses of light tracing paths through its surface, as if taunting you to break its shimmering surface.',
    },
    {
      kind: 'text',
      text: 'You reach out and strike with all your might. <i>Boom</i>! A crack appears, but then an instant later it vanishes as if it never was. Pulses of light shimmer across the surface, dancing almost in glee at your failed attempt to break through. You narrow your eyes. If you wish to enter, you will need to strike with precision and power beyond what any normal obstacle would require.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Attempt to breach the wall',
          children: [
            {
              kind: 'combat',
              enemies: [yinyingPillarWall],
              victory: [
                {
                  kind: 'text',
                  text: "Your final strike lands in perfect synchronization with the barrier's pulse. For a moment, nothing happens. Then a sound like shattering glass that makes no noise fills your mind as the surface before you develops a crack, then another, spreading outward in a spiderweb pattern.",
                },
                {
                  kind: 'text',
                  text: 'The fissures spread, and a section of the wall simply... dissolves, revealing a passage beyond. The edges of the opening ripple like water before stabilizing, creating an archway that seems to invite you inward.',
                },
              ],
              defeat: [
                {
                  kind: 'text',
                  text: "Your attacks land against the wall, but they aren't synchronized properly with its pulses. Each strike you land seems to be absorbed, the energy dispersing throughout the structure before sealing itself closed again. The barrier flares with light, pushing back against your attempts. You'll need to be stronger, or perhaps approach this differently, to break through.",
                },
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
        {
          text: 'Leave and return when better prepared',
          children: [
            {
              kind: 'text',
              text: "You decide that whatever lies beyond this strange barrier is best approached with greater preparation. You mark the location in your mind and turn back, planning to return when you've cultivated further.",
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'location',
      location: yinyingPillarInterior.name,
    },
    {
      kind: 'text',
      text: 'You step through the opening and into a space that defies comprehension. You stand upon what appears to be a spiralling path that climbs upward through an impossibly vast interior. The sky around you is the colour of the same milky jade material, but here it pulses with brighter, more defined patterns. As if you are inside a world of that strange substance.',
    },
    {
      kind: 'text',
      text: "Looking up, you can see no ceiling, only darkness. Looking down reveals the same endless abyss. You get the distinct impression that you aren't where you were before, but somewhere alien and ancient. The path beneath your feet is the only solid thing in this place, winding upward into the void, a climb into something <i>beyond</i>.",
    },
    {
      kind: 'text',
      text: 'As you begin to ascend the path, you notice script twisting into brief life in the empty air around you. Not in any language you recognize, yet somehow you can almost grasp their meaning. Impressions of creation, protection, and a desperate struggle against something vast and hungry that lies beyond the world.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Study the script more carefully',
          children: [
            {
              kind: 'text',
              text: 'You pause to examine the script more carefully. As you focus, the characters seem to shift, briefly resolving into something almost readable before flowing back into incomprehensibility.',
            },
            {
              kind: 'text',
              text: 'A fragment comes clear for just a moment: "...the pillar stands between the firmament and creation, a bulwark against the void\'s hunger..." before dissolving again into the unknowable script.',
            },
            {
              kind: 'text',
              text: 'Try as you might, you cannot decipher any of the rest. Every further attempt you make to force clarity only results in the script dissolving into a haze of shadow and light.',
            },
          ],
        },
        {
          text: 'Continue ascending',
          children: [],
        },
      ],
    },
    {
      kind: 'text',
      text: 'As you climb higher, the path narrows. The air, if it can be called that in this strange space, grows... heavier with each breath. More <i>real</i>. Images begin to form in the air around you, impressions of meaning that force their way directly into your mind without passing through your eyes.',
    },
    {
      kind: 'text',
      text: 'You see a figure, indistinct but radiating incomprehensible power, reaching upward as if to grasp the heavens. Around this figure swirl patterns that remind you of the techniques used by different schools - celestial, cloud, fist, weapon, blood, blossom - yet they seem more complete here, more unified.',
    },
    {
      kind: 'text',
      text: 'Then you see the figure hunched over, gently cradling something in its hands. A bubble, within which an entire world spins. Flashes of light and shadow strike out in vicious arcs, tearing across the figure and the world it holds.',
    },
    {
      kind: 'text',
      text: 'Then, the figure is gone, and the world floats alone and vulnerable. The blows come again and again, each one striking the world and sending ripples through the fabric of reality.',
    },
    {
      kind: 'text',
      text: "Then... the images vanish, and you are suddenly standing on a narrow ledge, the path having disappeared into nothingness. Below you, the void yawns, and above, the darkness seems to pulse with a life of its own. The only way forward is a narrow bridge that leads to a circular platform at the very apex of this place. Here the energy in the air is so dense it's visible, swirling motes of light that flow like water around a central point.",
    },
    {
      kind: 'text',
      text: `At that center floats a shadowy figure. Not the absence of light, but a presence that seems to deny reality itself. Slowly, the shadow turns toward you, though it has no eyes or face to speak of. Just an indistinct blur where it should have features. A pressure builds in your mind, not hostile but evaluating. Then, a voice that isn't a voice at all resonates directly within your thoughts.`,
    },
    {
      kind: 'speech',
      character: creatorEcho.name,
      pose: 'stern',
      text: '"The seventh arrives. You who carry a spark of the origin. Show your worth."',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Who are you?',
          children: [
            {
              kind: 'text',
              text: 'The shadow ripples, something like amusement or perhaps sorrow emanating from it.',
            },
            {
              kind: 'speech',
              character: creatorEcho.name,
              text: '"I am an echo of an echo. Memory of a memory. What remains when all else is scattered. I guarded. I failed. I wait." It\'s voice grows stronger. "I judge."',
            },
            {
              kind: 'speech',
              character: creatorEcho.name,
              pose: 'stern',
              text: '"You are the seventh. You are also the last. Show that you have the strength to do what must be done."',
            },
          ],
        },
        {
          text: 'Ready yourself for battle',
          children: [
            {
              kind: 'text',
              text: "You sense the shadow's intent and immediately gather your power. The shadow seems to approve, power thrumming into life around it.",
            },
            {
              kind: 'speech',
              character: creatorEcho.name,
              text: '"Good. Instinct remains. Show your worth, fragment."',
            },
          ],
        },
      ],
    },
    {
      kind: 'combat',
      enemies: [creatorEchoV],
      victory: [
        {
          kind: 'text',
          text: "Your final technique strikes true, passing through the shadow's form. For a moment, it stands unchanged. Then, like smoke in a breeze, it begins to disperse. Yet there is no sense of defeat from it, only... satisfaction.",
        },
        {
          kind: 'speech',
          character: creatorEcho.name,
          text: '"Worthy." The voice-that-is-not-a-voice resonates one final time. "Like the six that came before. You must not fail, the world cannot await an eighth. Be strong, final Ascender."',
        },
        {
          kind: 'text',
          text: "The shadow dissolves completely, and in its place two objects hover in the air. A crystal that pulses with pure qither, and what appears to be a jade slip inscribed with a technique unlike any you've seen before.",
        },
        {
          kind: 'addItem',
          item: {
            name: originFragment.name,
          },
          amount: '1',
        },
        {
          kind: 'unlockTechnique',
          technique: sixfoldResonanceStance.name,
        },
        {
          kind: 'analytics',
          type: 'progression',
          eventName: 'pillarOfAscensionComplete',
        },
        {
          kind: 'flag',
          flag: minePillarCompleted,
          value: '1',
          global: true,
        },
        { kind: 'location', location: yinyingQitherCliff.name },
        {
          kind: 'text',
          text: 'The platform beneath you shimmers, and suddenly you find yourself staring at the milky jade wall once more.',
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: "The shadow's attacks overwhelm you, driving you to your knees. You expect a final blow, but it never comes. Instead, the shadow retreats, resuming its amorphous form.",
        },
        {
          kind: 'speech',
          character: creatorEcho.name,
          pose: 'stern',
          text: '"Not yet ready. You cannot do what must be done. Go, train yourself, improve yourself. Return when you can fulfil your purpose."',
        },
        { kind: 'location', location: yinyingQitherCliff.name },
        {
          kind: 'text',
          text: 'The platform beneath you shimmers, and suddenly you find yourself staring at the milky jade wall once more.',
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
  icon: pillarIcon,
  name: 'Pulsing Tower',
  description: 'The fragmented remains of an unimaginably old tower, pulsing with shining energy.',
  rarity: 'empowered',
  condition: '1',
  isUnique: true,
  completeFlag: minePillarCompleted,
};

export const vEarly: MineChamber[] = [
  { ...shardDeposit, rarity: 'empowered' },
  { ...abyssalPillCache, rarity: 'empowered' },
  oreDeposit,
  createQiPool('' + Math.floor(getRealmQi('pillarCreation', 'Early') * 0.6), 'empowered'),
  createSpiritStoneDeposit('' + getNumericReward(10000, 'pillarCreation', 'Early'), 'empowered'),
];

export const vMid: MineChamber[] = [
  { ...shardDeposit, rarity: 'empowered', realmProgress: 'Middle' },
  { ...abyssalPillCache, rarity: 'empowered' },
  { ...pillarFragmentChamber, rarity: 'incandescent' },
  { ...shadowAbyssalLair, rarity: 'resplendent' },
  { ...corruptGearCache, rarity: 'resplendent' },
  { ...oreDeposit, realmProgress: 'Middle' },
  createQiPool('' + Math.floor(getRealmQi('pillarCreation', 'Middle') * 0.6), 'empowered'),
  createSpiritStoneDeposit('' + getNumericReward(10000, 'pillarCreation', 'Middle'), 'empowered'),
];

export const vLate: MineChamber[] = [
  { ...shardDeposit, rarity: 'incandescent', realmProgress: 'Late' },
  { ...abyssalPillCache, rarity: 'empowered' },
  { ...pillarFragmentChamber, rarity: 'resplendent' },
  { ...shadowAbyssalLair, rarity: 'resplendent' },
  { ...corruptGearCache, rarity: 'resplendent' },
  { ...oreDeposit, realmProgress: 'Late' },
  createQiPool('' + Math.floor(getRealmQi('pillarCreation', 'Late') * 0.6), 'empowered'),
  createSpiritStoneDeposit('' + getNumericReward(10000, 'pillarCreation', 'Late'), 'empowered'),
];
