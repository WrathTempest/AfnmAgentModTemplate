import { TalismanItem } from '../../../types/item';
import { Buff } from '../../../types/buff';
import { flag } from '../../../util/flag';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/Frost-DrinkerSigil.png';

const description =
  "A flat sigil with a dead-qi crystal set at its centre. The crystal is normally inert, refusing any qi the bearer presses into it. Against a frosted opponent it reverses: the crystal pulls qi outward through the wearer's palm, and the colder the opponent grows the stronger the draw.";

const makeSigilBuff = (name: string, perStack: number): Buff => ({
  name,
  icon,
  canStack: false,
  stacks: 1,
  stats: {
    power: {
      value: perStack,
      stat: 'power',
      eqn: `target.${flag('Frostbite')}`,
      upgradeKey: 'sigilPower',
    },
  },
  type: 'cloud',
  statsTooltip: `Power: {power} per stack of <name>Frostbite</name> on the opponent.`,
});

export const frostDrinkerSigil: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeSigilBuff('Frost-Drinker Sigil', 0.005),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Frost-Drinker Sigil',
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const frostDrinkerSigilPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeSigilBuff('Frost-Drinker Sigil+', 0.008),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Frost-Drinker Sigil+',
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const frostDrinkerSigilS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeSigilBuff('Frost-Drinker Sigil S', 0.01),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Frost-Drinker Sigil S',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('sigilPower', 'Power', {
        tooltip:
          'Increase <name>Power</name> gained per <name>Frostbite</name> on the opponent by <num>{change}%</num>',
      }),
  },
};

export const frostDrinkerSigils = [frostDrinkerSigil, frostDrinkerSigilPlus, frostDrinkerSigilS];
