import { Buff, ClothingItem } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { flag } from '../../../util/flag';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { moonlight, eternalMoonlight } from '../../techniques/celestial/celestial';
import icon from '../../../assets/item/clothing/lunarFeatherPlume.png';

const createRobeBuff = (name: string, power: number): Buff => ({
  name: name,
  icon: icon,
  canStack: false,
  statsTooltip: `Power: <num>{power}</num> per <name>Moonlight</name> and <name>Eternal Moonlight</name>`,
  stats: {
    power: {
      value: power,
      stat: 'power',
      eqn: `${flag(eternalMoonlight.name)} + ${flag(moonlight.name)}`,
      upgradeKey: 'lunarPower',
    },
  },
  tooltip: `At the start of each round, convert {roundStart.convertSelf.amount.percent} of your <name>Moonlight</name> to <name>Eternal Moonlight</name>.`,
  onRoundStartEffects: [
    {
      kind: 'convertSelf',
      source: moonlight,
      target: eternalMoonlight,
      amount: {
        value: 0.5,
        stat: undefined,
        scaling: moonlight.name,
        upgradeKey: 'moonConvert',
      },
    },
  ],
  stacks: 1,
});

export const lunarFeatherPlume: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.75),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    celestialBoost: 15,
  },
  buffs: [
    {
      buff: createRobeBuff('Lunar Feather Plume', 0.01),
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Lunar Feather Plume',
  description:
    "The mystical properties of the lunar feathers cause any who wear this robe to draw enamored looks. During the day the feathers are beautiful and lustrous and at night the moonlight seeps into the feathers emitting incandescent light, the resulting glow makes the wearer look to be the ruler of the heavens. Despite the feather's powerful boon to celestial cultivators, many seek this robe out just for the beautifying effects, largely due to Progenitor Lu Bu Lin gifting a robe to each of his many concubines. As such, amongst the noble circle, this robe is considered the ultimate expression of love.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const lunarFeatherPlumePlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.85),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    celestialBoost: 25,
  },
  buffs: [
    {
      buff: createRobeBuff('Lunar Feather Plume', 0.01),
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Lunar Feather Plume+',
  description:
    "The mystical properties of the lunar feathers cause any who wear this robe to draw enamored looks. During the day the feathers are beautiful and lustrous and at night the moonlight seeps into the feathers emitting incandescent light, the resulting glow makes the wearer look to be the ruler of the heavens. Despite the feather's powerful boon to celestial cultivators, many seek this robe out just for the beautifying effects, largely due to Progenitor Lu Bu Lin gifting a robe to each of his many concubines. As such, amongst the noble circle, this robe is considered the ultimate expression of love.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const lunarFeatherPlumeS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.95),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    celestialBoost: 35,
  },
  buffs: [
    {
      buff: createRobeBuff('Lunar Feather Plume', 0.01),
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Lunar Feather Plume S',
  description:
    "The mystical properties of the lunar feathers cause any who wear this robe to draw enamored looks. During the day the feathers are beautiful and lustrous and at night the moonlight seeps into the feathers emitting incandescent light, the resulting glow makes the wearer look to be the ruler of the heavens. Despite the feather's powerful boon to celestial cultivators, many seek this robe out just for the beautifying effects, largely due to Progenitor Lu Bu Lin gifting a robe to each of his many concubines. As such, amongst the noble circle, this robe is considered the ultimate expression of love.",
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    enhancingEcho: harmonyStatUpgrade('stats_defense', 'Armour'),
    alchemical: harmonyStatUpgrade('stats_celestialBoost', 'Celestial Boost'),
    inscription: harmonyStatUpgrade('stats_charisma', 'Charisma'),
    forge: harmonyStatUpgrade('lunarPower', 'Power', {
        tooltip:
          'Increase the <name>Power</name> gained per <name>Moonlight</name> by <num>{change}%</num>',
      }),
    // Half the Moonlight converts each round; +10 points of that is a fifth
    // more, the standard four-tier step.
    resonance: harmonyStatUpgrade('moonConvert', 'Moonlight', {
        tooltip:
          'Convert <num>{change}%</num> more of your <name>Moonlight</name> to <name>Eternal Moonlight</name>',
      }),
    eccentricDecree: harmonyStatUpgrade('stats_itemEffectiveness', 'Item Effectiveness'),
  },
};

export const lunarFeatherPlumes = [lunarFeatherPlume, lunarFeatherPlumePlus, lunarFeatherPlumeS];
