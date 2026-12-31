import { MineChamber } from '../../types/mine';

import spiritStoneMine from '../../assets/screens/mine/spiritStoneMine.png';
import goldMineIcon from '../../assets/screens/mine/goldMine.png';
import qiIcon from '../../assets/screens/mine/qiPool.png';
import shardMineIcon from '../../assets/screens/mine/shardMine.png';
import pillCacheIcon from '../../assets/screens/mine/pillCache.png';
import equipmentCacheIcon from '../../assets/screens/mine/equipmentCache.png';
import furyLairIcon from '../../assets/screens/mine/furyLair.png';
import jadeMineIcon from '../../assets/screens/mine/jadeMine.png';

import { rarities, Rarity } from '../../types/rarity';
import { getRealmQi } from '../../util/getMaxQi';
import { shardsIV } from '../items/technique/shard';
import { mineEnchantments } from '../enchantment/mine/mineEnchantments';
import { enchantmentToItemName } from '../items/enchantment/enchantments';
import { ancientHealingPillMap } from '../items/pills/combatPills/healingPill';
import { ancientFlaringPillMap } from '../items/pills/combatPills/flaringPill';
import { ancientRegenPillMap } from '../items/pills/combatPills/regenPill';
import { ancientPulseHealPillMap } from '../items/pills/combatPills/pulseHealPill';
import { corruptShadowLamellars } from '../items/clothing/corruptShadowLamellar';
import { corruptShadowTalismans } from '../items/talisman/corruptShadowTalisman';
import { getNumericReward } from '../../util/getNumericReward';
import { abyssalFury } from '../monsters/mine/abyssalFury';
import { shadowSpewer } from '../monsters/mine/shadowSpewer';
import { abyssalForgewalker } from '../monsters/mine/abyssalForgewalker';
import { ancientBarrierPillMap } from '../items/pills/combatPills/barrierPill';
import { bandedDragonJade } from '../items/treasure/mine';

const jadeDeposit: MineChamber = {
  kind: 'ore',
  ores: [{ item: bandedDragonJade.name, rarity: bandedDragonJade.rarity }],
  quantity: 4,
  icon: jadeMineIcon,
  name: 'Banded Dragon Jade Deposit',
  description: 'Contains mineable veins of Banded Dragon Jade',
  rarity: 'qitouched',
  condition: '1',
};

// content:
// Qi
// Spirit stone mine
// Shards
// Enchantments
// Shadow gear - crafted Bosses - low sickness
// Shadow gear - dropped - high sickness
// Shadow motes
// Concoctions
// Lore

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
  ores: shardsIV.map((e) => ({ item: e.name, rarity: 'mundane' })),
  quantity: 10,
  icon: shardMineIcon,
  name: 'Technique Shard Deposit',
  description: 'Contains mineable veins of assorted Technique Shards',
  rarity: 'empowered',
  condition: '1',
};

// add dual technique shards

const abyssalForge: MineChamber = {
  kind: 'event',
  event: [
    {
      kind: 'text',
      text: 'As you approach the end of the tunnel, the bare rock walls suddenly shift to that of smoothly worked stone. A vast chamber opens before you, its stepped sides descending to a dais at its center. Upon the dais rests a massive forge, its fires burning with an otherworldly light.',
    },
    {
      kind: 'text',
      text: 'Yet, before you can ponder the strangeness of this place, a roar echoes through the chamber. A massive guardian of metal, as black as the shadows that infest the mine, rises from the dais and turns towards you. If you want to claim the treasures within, you will have to fight.',
    },
    {
      kind: 'combat',
      enemies: [abyssalForgewalker],
      victory: [
        {
          kind: 'text',
          text: 'As the guardian crumbles into dust, you step past it to climb the dais and claim your prize. A shard of tainted power, ready to be melded into a piece of equipment to grant it new power.',
        },
        {
          kind: 'dropItem',
          items: mineEnchantments
            .filter((e) => e.realm === 'coreFormation' && e.rarity !== 'transcendent')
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
  icon: goldMineIcon,
  name: 'Abyssal Forge',
  description:
    'The remains of an ancient forge. How it arrived this deep is unknown, but it is surely full of riches for the taking',
  rarity: 'resplendent',
  condition: '1',
};

const abyssalPillCache: MineChamber = {
  kind: 'random',
  items: [
    { item: { name: ancientHealingPillMap.coreFormation.name }, rarity: 'mundane' },
    { item: { name: ancientFlaringPillMap.coreFormation.name }, rarity: 'mundane' },
    { item: { name: ancientRegenPillMap.coreFormation.name }, rarity: 'mundane' },
    { item: { name: ancientPulseHealPillMap.coreFormation.name }, rarity: 'mundane' },
    { item: { name: ancientBarrierPillMap.coreFormation.name }, rarity: 'mundane' },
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

const corruptArmourCache: MineChamber = {
  kind: 'random',
  items: [
    ...corruptShadowLamellars.map((e) => ({
      item: { name: e.name, hiddenPotential: rarities.indexOf(e.rarity) },
      rarity: e.rarity,
    })),
  ],
  intro:
    'Eventually, the corridor opens out to a small cavern, and what looks to be the remains of a small armoury. The shadows lie heavy over every surface, their profane influence twisting the very air. With care, you begin to sift through the remains, looking for anything of value.',
  outro: 'With the armoury empty, you leave the chamber behind.',
  quantity: 1,
  icon: equipmentCacheIcon,
  name: 'Corrupt Armour Cache',
  description: 'An ancient cache of shadow-corrupted armour',
  rarity: 'resplendent',
  condition: '1',
};

const corruptTalismanCache: MineChamber = {
  kind: 'random',
  items: [
    ...corruptShadowTalismans.map((e) => ({
      item: { name: e.name, hiddenPotential: rarities.indexOf(e.rarity) },
      rarity: e.rarity,
    })),
  ],
  intro:
    'Eventually, the corridor opens out to a small cavern, and what looks to be the remains of a small armoury. The shadows lie heavy over every surface, their profane influence twisting the very air. With care, you begin to sift through the remains, looking for anything of value.',
  outro: 'With the armoury empty, you leave the chamber behind.',
  quantity: 1,
  icon: equipmentCacheIcon,
  name: 'Corrupt Talisman Cache',
  description: 'An ancient cache of shadow-corrupted talismans',
  rarity: 'resplendent',
  condition: '1',
};

const abyssalFuryLair: MineChamber = {
  kind: 'event',
  event: [
    {
      kind: 'text',
      text: `The shadows grow thicker and thicker as you approach the lair, until they almost seem to push back against you, tingling against your skin and sapping your strength. Then, you enter the chamber itself. At its heart lurks the fury, held up by a churning cloud of shadow. A malevolence emanates from it, starkly noticeable in the otherwise featureless expanses of rock. This thing hates you, hates everything alive, and will stop at nothing until all lie dead.`,
    },
    {
      kind: 'combat',
      enemies: [abyssalFury],
      victory: [
        {
          kind: 'text',
          text: 'Finally the Fury collapses into the smoke-shadows it came from, leaving behind nothing but the hardened orb that made up its core. As you collect it, the shadows around you fade a little, the oppressive atmosphere reducing to a mere dull-unsettling.',
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'The Fury proves too strong, and you are forced to flee.',
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
  icon: furyLairIcon,
  name: 'Abyssal Fury Lair',
  description: 'The lair of an Abyssal Fury.',
  rarity: 'incandescent',
  condition: '1',
};

const shadowSpewerLair: MineChamber = {
  kind: 'event',
  event: [
    {
      kind: 'text',
      text: 'The chamber is filled with a thick, choking mist, and the air is heavy with the stench of decay. As you move further in, you see the source of the corruption: a massive, writhing mass of shadow, its form constantly shifting and twisting. It seems to sense your presence, and with a roar, it lunges forward, ready to consume you.',
    },
    {
      kind: 'combat',
      enemies: [shadowSpewer],
      victory: [
        {
          kind: 'text',
          text: 'With a final blow, the shadow creature collapses, leaving behind a pile of shadow-infused remains.',
        },
      ],
      defeat: [
        {
          kind: 'text',
          text: 'Unable to defeat the shadow creature, you retreat.',
        },
        {
          kind: 'exit',
        },
      ],
    },
  ],
  icon: furyLairIcon,
  name: 'Shadow Spewer Lair',
  description: 'A chamber filled with a writhing mass of shadow, constantly shifting and twisting.',
  rarity: 'resplendent',
  condition: '1',
};

export const ivEarly: MineChamber[] = [
  jadeDeposit,
  { ...shardDeposit, rarity: 'empowered' },
  { ...abyssalPillCache, rarity: 'empowered' },
  { ...shadowSpewerLair, rarity: 'resplendent' },
  { ...corruptArmourCache, rarity: 'incandescent' },
  { ...corruptTalismanCache, rarity: 'incandescent' },
  createQiPool('' + Math.floor(getRealmQi('coreFormation', 'Early') * 0.6), 'empowered'),
  createSpiritStoneDeposit('' + getNumericReward(7500, 'coreFormation', 'Early'), 'empowered'),
];

export const ivMid: MineChamber[] = [
  { ...jadeDeposit, realmProgress: 'Middle' },
  { ...shardDeposit, rarity: 'empowered', realmProgress: 'Middle' },
  { ...abyssalForge, rarity: 'resplendent' },
  { ...abyssalPillCache, rarity: 'empowered' },
  { ...shadowSpewerLair, rarity: 'resplendent' },
  { ...abyssalFuryLair, rarity: 'incandescent' },
  { ...corruptArmourCache, rarity: 'incandescent' },
  { ...corruptTalismanCache, rarity: 'incandescent' },
  createQiPool('' + Math.floor(getRealmQi('coreFormation', 'Middle') * 0.6), 'empowered'),
  createSpiritStoneDeposit('' + getNumericReward(7500, 'coreFormation', 'Middle'), 'empowered'),
];

export const ivLate: MineChamber[] = [
  { ...jadeDeposit, realmProgress: 'Late' },
  { ...shardDeposit, rarity: 'incandescent', realmProgress: 'Late' },
  { ...abyssalForge, rarity: 'resplendent' },
  { ...abyssalPillCache, rarity: 'empowered' },
  { ...shadowSpewerLair, rarity: 'resplendent' },
  { ...abyssalFuryLair, rarity: 'resplendent' },
  { ...corruptArmourCache, rarity: 'incandescent' },
  { ...corruptTalismanCache, rarity: 'incandescent' },
  createQiPool('' + Math.floor(getRealmQi('coreFormation', 'Late') * 0.6), 'empowered'),
  createSpiritStoneDeposit('' + getNumericReward(7500, 'coreFormation', 'Late'), 'empowered'),
];
