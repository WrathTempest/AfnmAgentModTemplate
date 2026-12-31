import { TalismanItem } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/AbyssalSeal.png';

const description =
  'A talisman cut from the deepest stone of the Shugou Chasm, inscribed by craftsmen who specialise in the conversion of void pressure into protective formations. It is a direct refinement of the compressed armour talisman tradition, worked at greater depth and with an additional binding layer.';

export const abyssalSeal: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Abyssal Seal',
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: {
              name: 'Abyssal Armour',
              icon,
              canStack: true,
              stats: {
                protection: {
                  value: 15,
                  stat: undefined,
                  scaling: 'stacks',
                  max: { value: 15 * 6, stat: undefined },
                },
                barrierMitigation: {
                  value: 1,
                  stat: undefined,
                  scaling: 'stacks',
                  max: { value: 1 * 6, stat: undefined },
                },
                dr: {
                  value: 1,
                  stat: undefined,
                  scaling: 'stacks',
                  max: { value: 1 * 6, stat: undefined },
                },
              },
              afterTechniqueEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
              stacks: 1,
            },
            amount: { value: 6, stat: undefined },
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Abyssal Seal',
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const abyssalSealPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Abyssal Seal+',
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: {
              name: 'Abyssal Armour',
              icon,
              canStack: true,
              stats: {
                protection: {
                  value: 15,
                  stat: undefined,
                  scaling: 'stacks',
                  max: { value: 15 * 7, stat: undefined },
                },
                barrierMitigation: {
                  value: 2,
                  stat: undefined,
                  scaling: 'stacks',
                  max: { value: 2 * 7, stat: undefined },
                },
                dr: {
                  value: 2,
                  stat: undefined,
                  scaling: 'stacks',
                  max: { value: 2 * 7, stat: undefined },
                },
              },
              afterTechniqueEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
              stacks: 1,
            },
            amount: { value: 7, stat: undefined },
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Abyssal Seal+',
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const abyssalSealS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Abyssal Seal S',
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: {
              name: 'Abyssal Armour',
              icon,
              canStack: true,
              stats: {
                protection: {
                  value: 15,
                  upgradeKey: 'protection',
                  stat: undefined,
                  scaling: 'stacks',
                  max: { value: 15 * 8, stat: undefined, upgradeKey: 'protection' },
                },
                barrierMitigation: {
                  value: 3,
                  upgradeKey: 'barrierMitigation',
                  stat: undefined,
                  scaling: 'stacks',
                  max: { value: 3 * 8, stat: undefined, upgradeKey: 'barrierMitigation' },
                },
                dr: {
                  value: 3,
                  upgradeKey: 'dr',
                  stat: undefined,
                  scaling: 'stacks',
                  max: { value: 3 * 8, stat: undefined, upgradeKey: 'dr' },
                },
              },
              afterTechniqueEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
              stacks: 1,
            },
            amount: { value: 8, stat: undefined },
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Abyssal Seal S',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('protection', 'Protection', {
        tooltip: 'Increase <name>Protection</name> gained per stack by <num>{change}%</num>',
      }),
    resonance: harmonyStatUpgrade('barrierMitigation', 'Barrier Effectiveness'),
    eccentricDecree: harmonyStatUpgrade('dr', 'Damage Resistance'),
  },
};

export const abyssalSeals = [abyssalSeal, abyssalSealPlus, abyssalSealS];
