import { MineChamber } from '../../types/mine';

import spiritStoneMine from '../../assets/screens/mine/spiritStoneMine.png';
import qiIcon from '../../assets/screens/mine/qiPool.png';
import shardMineIcon from '../../assets/screens/mine/shardMine.png';
import pillCacheIcon from '../../assets/screens/mine/pillCache.png';
import goldMineIcon from '../../assets/screens/mine/goldMine.png';
import equipmentCacheIcon from '../../assets/screens/mine/equipmentCache.png';
import pillarIcon from '../../assets/screens/mine/TheWound.png';

import { rarities, Rarity } from '../../types/rarity';
import { getRealmQi } from '../../util/getMaxQi';
import { getNumericReward } from '../../util/getNumericReward';
import { shardsVI, shadowShardVI } from '../items/technique/shard';
import { ancientHealingPillMap } from '../items/pills/combatPills/healingPill';
import { ancientFlaringPillMap } from '../items/pills/combatPills/flaringPill';
import { ancientRegenPillMap } from '../items/pills/combatPills/regenPill';
import { ancientPulseHealPillMap } from '../items/pills/combatPills/pulseHealPill';
import { ancientBarrierPillMap } from '../items/pills/combatPills/barrierPill';
import { mineEnchantments } from '../enchantment/mine/mineEnchantments';
import { enchantmentToItemName } from '../items/enchantment/enchantments';
import { gildedGoldwalker } from '../monsters/mine/gildedGoldwalker';
import { goldmarrowSovereign } from '../monsters/mine/goldmarrowSovereign';
import { gildedCarapaces } from '../items/clothing/gildedCarapace';
import { goldmarrowCharms } from '../items/talisman/goldmarrowCharm';
import { auricCensers } from '../items/artefacts/auricCenser';
import { theWoundFound } from '../quests/shadowsBeneath';
import { pillarRemains } from './v';
import { ruGongShardFound } from '../quests/questFlags';
import { shadowSickness } from './shadowSickness';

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

const shardOres: { item: string; rarity: Rarity }[] = [
  ...shardsVI.map((e): { item: string; rarity: Rarity } => ({ item: e.name, rarity: 'mundane' })),
  { item: shadowShardVI.name, rarity: 'mundane' },
  { item: shadowShardVI.name, rarity: 'mundane' },
];

const shardDeposit: MineChamber = {
  kind: 'ore',
  ores: shardOres,
  quantity: 10,
  icon: shardMineIcon,
  name: 'Technique Shard Deposit',
  description: 'Contains mineable veins of assorted Technique Shards',
  rarity: 'incandescent',
  condition: '1',
};

const abyssalPillCache: MineChamber = {
  kind: 'random',
  items: [
    { item: { name: ancientHealingPillMap.lifeFlourishing.name }, rarity: 'mundane' },
    { item: { name: ancientFlaringPillMap.lifeFlourishing.name }, rarity: 'mundane' },
    { item: { name: ancientRegenPillMap.lifeFlourishing.name }, rarity: 'mundane' },
    { item: { name: ancientPulseHealPillMap.lifeFlourishing.name }, rarity: 'mundane' },
    { item: { name: ancientBarrierPillMap.lifeFlourishing.name }, rarity: 'mundane' },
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

const gildedVault: MineChamber = {
  kind: 'event',
  event: [
    {
      kind: 'text',
      text: 'The tunnel opens onto a vault of dark stone, its every surface run through with cooled veins of gold. At the centre a goldwalker stands over a heaped trove of shadow-touched shards, taller and brighter than its kin, gold welling molten from the cracks across its hide. It turns its blank gaze on you and sets itself between you and the trove.',
    },
    {
      kind: 'combat',
      enemies: [gildedGoldwalker],
      victory: [
        {
          kind: 'text',
          text: 'The goldwalker buckles and comes apart, the gold cooling to dull flakes across the floor. You climb the heap it guarded and pry a shard of tainted power loose from the hoard.',
        },
        {
          kind: 'dropItem',
          items: mineEnchantments
            .filter((e) => e.realm === 'lifeFlourishing' && e.rarity !== 'transcendent')
            .map((e) => ({ item: { name: enchantmentToItemName(e) }, amount: '1' })),
          count: '1',
        },
        {
          kind: 'text',
          text: 'With the treasure in your grasp, you leave the vault behind.',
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
  icon: goldMineIcon,
  name: 'Gilded Vault',
  description: 'A vault of gold-veined stone, guarded by a goldwalker grown fat on the mine.',
  rarity: 'resplendent',
  condition: '1',
};

const corruptGearCache: MineChamber = {
  kind: 'random',
  items: [
    ...gildedCarapaces.map((e) => ({
      item: { name: e.name, hiddenPotential: rarities.indexOf(e.rarity) + 1 },
      rarity: e.rarity,
    })),
    ...goldmarrowCharms.map((e) => ({
      item: { name: e.name, hiddenPotential: rarities.indexOf(e.rarity) + 1 },
      rarity: e.rarity,
    })),
    ...auricCensers.map((e) => ({
      item: { name: e.name, hiddenPotential: rarities.indexOf(e.rarity) + 1 },
      rarity: e.rarity,
    })),
  ],
  intro:
    'The corridor opens onto a small cavern strewn with gilded wreckage, the gear of those who came before, gone to gold where the mine reached into it. You begin to sift through the pieces, looking for anything still worth carrying.',
  outro: 'With the cache picked clean, you leave the chamber behind.',
  quantity: 1,
  icon: equipmentCacheIcon,
  name: 'Gilded Equipment Cache',
  description: 'A cache of equipment slowly turned to corrupted gold',
  rarity: 'resplendent',
  condition: '1',
};

export const theWound: MineChamber = {
  kind: 'event',
  event: [
    {
      kind: 'flag',
      flag: theWoundFound,
      value: '1',
      global: true,
    },
    {
      kind: 'text',
      text: 'Once more you weave through the tunnels below the strange tower you encountered above, the black-rock giving way to milk-jade as the tunnel opens to a vast cavern. Unlike the rest of the mine, the cavern is lit by a soft, eerie glow, emanating from the great pillar that rises from its center to intersect with the ceiling far above. Veins of the jade spread out from that point like veins, piercing the caverns walls in all directions.',
    },
    {
      kind: 'text',
      text: 'But it is what is at the center that captures your attention. Shadow, thick and inky, flowing from a great fissure in the pillar, pooling at its base and spreading across the cavern floor. It writhes as if alive, shapes forming and reforming within it. Here and there towering figures loom, the golden bodies of goldwalkers, obsidian stalkers, and other creatures you only dimly recognise from the writings about the mine. The shadow wraps around each, seeping into joints and spilling from empty eyesockets.',
    },
    {
      kind: 'text',
      text: 'Then the shadow parts for a moment, and you catch a glimps of something that takes your breath away. A <shard>shard</shard>. A tear in reality that warps the air around it, its edges frayed and seemingly woven into the structure of the jade around it. Then, the shadow obscures it once more.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Leave the chamber.',
          children: [
            {
              kind: 'text',
              text: 'You decide that some mysteries are best left alone, and retreat back to the tunnels, leaving the tower behind you for now.',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Approach the shard.',
          children: [],
        },
      ],
    },
    {
      kind: 'text',
      text: 'Steeling yourself, you spring from the tunnel into the cavern. The shadow instantly curls around you with a raw hunger you can feel, and you are forced to call on your qi to keep it at bay. Step by step you make your way toward the pillar, senses alert for any movement. So it is no surprise when you see the shadow coalesce around one of the golden giants and send it grinding into life.',
    },
    {
      kind: 'combat',
      enemies: [goldmarrowSovereign],
      victory: [],
      playerBuffs: [
        {
          ...shadowSickness,
          stacks: 9,
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'The shadow overwhelms you, forcing you to flee back to the safety of the tunnel. It seems the pillar will have to wait for another day.',
        },
        {
          kind: 'exit',
        },
      ],
    },
    {
      kind: 'text',
      text: "The goldwalker collapses, and the press of the shadow eases for a moment. Wasting no time you rush forward. Then, the pillar is before you. Towering almost out of sight, a vast majesty that resonates with something inside you. A feeling of... care? Protection? Guidance? It's hard to say exactly, but you feel drawn to it nonetheless.",
    },
    {
      kind: 'text',
      text: 'But then your eyes fall on the great fissure, and the <shard>shard</shard> nestled within it. A tear that almost seems to be in yourself as much as the jade before you. As you watch, qi pulses once more and a black globule tears itself free of the <shard>shards</shard> surface, before falling to join the rest of the shadow carpeting the cavern floor. This <i>must</i> be the source of the shadow. You are sure of it.',
    },
    {
      kind: 'flag',
      flag: ruGongShardFound,
      value: '1',
      global: true,
    },
    {
      kind: 'text',
      text: 'Climbing up the smooth jade surface, you reach the shard and inspect it closer. Unlike the others you have seen, this one has strangely frayed edges, as if torn apart. Each edge meets the jade at a point shimmering with faint gold. Squinting closer you see it for what it is. Formation lines. Tiny, perfect, and shimmering with energy. This was no coincidence. The shard was deliberately embedded here. The question is why? And by whom?',
    },
  ],
  icon: pillarIcon,
  name: 'The Wound',
  description: 'A shattered wall of jade and shimmering power',
  rarity: 'incandescent',
  condition: '1',
  isUnique: true,
  completeFlag: ruGongShardFound,
  // Spawn directly below the Pulsing Tower (within 3 columns), so the descent to
  // the wound reads as straight down from the tower's root.
  anchorToUnique: { name: pillarRemains.name, maxOffset: 3 },
};

export const viEarly: MineChamber[] = [
  { ...shardDeposit, rarity: 'incandescent' },
  { ...abyssalPillCache, rarity: 'resplendent' },
  createQiPool('' + Math.floor(getRealmQi('lifeFlourishing', 'Early') * 0.6), 'incandescent'),
  createSpiritStoneDeposit(
    '' + getNumericReward(12500, 'lifeFlourishing', 'Early'),
    'incandescent',
  ),
];

export const viMid: MineChamber[] = [
  { ...shardDeposit, rarity: 'incandescent', realmProgress: 'Middle' },
  { ...abyssalPillCache, rarity: 'resplendent' },
  { ...gildedVault, rarity: 'incandescent' },
  { ...corruptGearCache, rarity: 'incandescent' },
  createQiPool('' + Math.floor(getRealmQi('lifeFlourishing', 'Middle') * 0.6), 'incandescent'),
  createSpiritStoneDeposit(
    '' + getNumericReward(12500, 'lifeFlourishing', 'Middle'),
    'incandescent',
  ),
];

export const viLate: MineChamber[] = [
  { ...shardDeposit, rarity: 'transcendent', realmProgress: 'Late' },
  { ...abyssalPillCache, rarity: 'resplendent' },
  { ...gildedVault, rarity: 'resplendent' },
  { ...corruptGearCache, rarity: 'incandescent' },
  createQiPool('' + Math.floor(getRealmQi('lifeFlourishing', 'Late') * 0.6), 'incandescent'),
  createSpiritStoneDeposit('' + getNumericReward(12500, 'lifeFlourishing', 'Late'), 'incandescent'),
];
