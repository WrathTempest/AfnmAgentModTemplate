import type { TalismanItem } from '../../../types/item';
import { mountainWardensSetBonus } from '../sets/mountainWardensRegalia';
import type { Buff } from '../../../types/buff';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import wardIcon from '../../../assets/item/talisman/mountainWardensSeal.png';

const makeWard = (damageMultiplier: number, disruptionRatio: number): Buff => ({
  name: "Mountain Warden's Ward",
  icon: wardIcon,
  stacks: 1,
  canStack: false,
  stats: {},
  tooltip:
    'Increase all damage dealt by {amplifier.percent}. Before each damage hit, deal <name>Disruption Damage</name> equal to {amplifier.damage.amount.percent} of that hit.',
  techniqueAmplifierEffects: [
    {
      appliesTo: ['damage'],
      amplifier: { value: damageMultiplier, stat: undefined, upgradeKey: 'damageMultiplier' },
      effects: [
        {
          kind: 'damage',
          damageType: 'disruption',
          amount: {
            value: disruptionRatio,
            stat: undefined,
            eqn: 'modifiedAmount',
            upgradeKey: 'disruptionRatio',
          },
        },
      ],
    },
  ],
});

export const mountainWardensTalisman: TalismanItem = {
  kind: 'talisman',
  name: "Mountain Warden's Seal",
  icon: wardIcon,
  description:
    "The craftsmen who developed the wardens' regalia studied how healers converted vitality into protective qi. Reversing the process proved troublesome, but forcing it upon an unwilling opponent was remarkably easy. A technique once reviled as touching on the demonic arts was turned to a weapon to be used to protect those who would guard the realm from things that would crush it to dust.",
  realm: 'pillarCreation',
  rarity: 'incandescent',
  stacks: 1,
  valueTier: 0,
  minimumPotential: 6,
  upgradeHarmonies: {
    resonance: harmonyStatUpgrade('disruptionRatio', 'Disruption Damage'),
    inscription: harmonyStatStep('damageMultiplier', 'Damage Multiplier', 4, {
      step: 0.02,
    }),
  },
  setBonus: mountainWardensSetBonus,
  buffs: [
    {
      buff: makeWard(1.1, 0.15),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
};

export const mountainWardensTalismanVI: TalismanItem = {
  ...mountainWardensTalisman,
  name: "Mountain Warden's Seal (VI)",
  realm: 'lifeFlourishing',
  upgradedFrom: mountainWardensTalisman,
  minimumPotential: 7,
  buffs: [{ buff: makeWard(1.2, 0.2), buffStacks: { value: 1, stat: undefined } }],
};
