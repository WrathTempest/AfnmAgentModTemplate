import { TalismanItem } from '../../../types/item';
import { Buff } from '../../../types/buff';
import { flag } from '../../../util/flag';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/SoulboneKnuckle-Seal.png';

const description =
  "A flat plate of soulbone bound across the first three knuckles. When the third tier of meridian seal closes on an opponent, the bone against the wearer's hand releases a small heat. Fist cultivators describe the sensation as identical to their own meridians under qi circulation, as though the bone recognised another's meridian closure as a form of its own.";

const makeKnuckleSealBuff = (name: string, perTier: number): Buff => ({
  name,
  icon,
  canStack: false,
  stacks: 1,
  stats: {
    fistBoost: {
      value: perTier,
      stat: undefined,
      eqn: `target.unique_${flag('Sealed Meridian')}`,
      upgradeKey: 'fistBoost',
    },
  },
  type: 'fist',
  statsTooltip: `Fist Boost: {fistBoost} per unique <name>Sealed Meridian</name> on your opponent.`,
});

export const soulboneKnuckleSeal: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeKnuckleSealBuff('Soulbone Knuckle-Seal', 30),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Soulbone Knuckle-Seal',
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const soulboneKnuckleSealPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeKnuckleSealBuff('Soulbone Knuckle-Seal+', 40),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Soulbone Knuckle-Seal+',
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const soulboneKnuckleSealS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeKnuckleSealBuff('Soulbone Knuckle-Seal S', 50),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Soulbone Knuckle-Seal S',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    resonance: harmonyStatUpgrade('fistBoost', 'Fist Boost', {
        tooltip:
          'Increase <name>Fist Boost</name> per unique <name>Sealed Meridian</name> on your opponent by <num>{change}%</num>',
      }),
  },
};

export const soulboneKnuckleSeals = [
  soulboneKnuckleSeal,
  soulboneKnuckleSealPlus,
  soulboneKnuckleSealS,
];
