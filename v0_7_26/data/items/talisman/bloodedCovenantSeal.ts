import { Buff, TalismanItem } from '../../../types';
import { bloodEcho } from '../../techniques/blood/bloodEcho';
import { puppetFlag } from '../../techniques/weapon/weapon';
import { flag } from '../../../util/flag';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import iconAsset from '../../../assets/item/talisman/BloodedCovenantSeal.png';

const weakestPuppetVar = `weakest_${flag(puppetFlag)}`;

const makeBuff = (name: string, repairAmount: number, echoPerPuppet: number): Buff => ({
  name,
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  tooltip: `After each technique, gain {buffSelf.amount} of {buffSelf.buff} per <name>Puppet</name>. If any <name>Puppet</name> is below <num>50%</num> health, lose <num>5%</num> of your max health as <name>True Damage</name> to repair the most damaged one for {repair.amount}.`,
  beforeTechniqueEffects: [
    {
      kind: 'buffSelf',
      buff: bloodEcho,
      amount: {
        value: echoPerPuppet,
        stat: undefined,
        scaling: flag(puppetFlag),
        upgradeKey: 'echo',
      },
    },
    {
      kind: 'damageSelf',
      amount: { value: 0.05, stat: 'maxhp' },
      damageType: 'true',
      condition: {
        kind: 'condition',
        condition: `${weakestPuppetVar} < 0.5`,
      },
    },
    {
      kind: 'repair',
      group: puppetFlag,
      rule: 'lowestHealth',
      amount: { value: repairAmount, stat: 'power', upgradeKey: 'repair' },
      condition: {
        kind: 'condition',
        condition: `${weakestPuppetVar} < 0.5`,
      },
    },
  ],
  stacks: 1,
});

export const bloodedCovenantSeal: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeBuff('Blooded Covenant Seal', 1, 1),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Blooded Covenant Seal',
  description:
    "The Jade Serpent Sect developed the practice of binding blood qi to weapon constructs out of necessity: the deep levels of Yu Mai are too hostile for flesh to maintain, but a cultivator's blood can sustain a puppet where their body cannot follow. The seal formalises that binding into a covenant, its formations recording the terms between the cultivator's vitality and the constructs they field.",
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const bloodedCovenantSealPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeBuff('Blooded Covenant Seal+', 1, 1.5),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Blooded Covenant Seal+',
  description:
    "The Jade Serpent Sect developed the practice of binding blood qi to weapon constructs out of necessity: the deep levels of Yu Mai are too hostile for flesh to maintain, but a cultivator's blood can sustain a puppet where their body cannot follow. The seal formalises that binding into a covenant, its formations recording the terms between the cultivator's vitality and the constructs they field.",
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const bloodedCovenantSealS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: makeBuff('Blooded Covenant Seal S', 2, 2),
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Blooded Covenant Seal S',
  description:
    "The Jade Serpent Sect developed the practice of binding blood qi to weapon constructs out of necessity: the deep levels of Yu Mai are too hostile for flesh to maintain, but a cultivator's blood can sustain a puppet where their body cannot follow. The seal formalises that binding into a covenant, its formations recording the terms between the cultivator's vitality and the constructs they field.",
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    resonance: harmonyStatStep('echo', 'Blood Echo', 8, {
        step: 1,
        tooltip:
          'Increase <name>Blood Echo</name> gained per <name>Puppet</name> by <num>{change}</num>',
      }),
    forge: harmonyStatUpgrade('repair', 'Repair', {
        tooltip: 'Increase <name>Puppet</name> repair healing by <num>{change}%</num>',
      }),
  },
};

export const bloodedCovenantSeals = [
  bloodedCovenantSeal,
  bloodedCovenantSealPlus,
  bloodedCovenantSealS,
];
