import { mirrorLightState, mirrorSilverState } from '../../vfx/states/combatStates';
import { illusionVfx } from '../../vfx/techniques/illusion';
import { ArtefactItem, ArtefactTechnique, Buff, Rarity } from '../../../types';
import {
  harmonyStacksStep,
  harmonyStatStep,
  harmonyStatUpgrade,
} from '../../../util/harmonyUpgradeHelpers';

import strikeIcon from '../../../assets/item/artefact/techniques/icon11.png';
import lightIcon from '../../../assets/item/artefact/techniques/icon3.png';
import silverIcon from '../../../assets/item/artefact/techniques/icon10.png';
import icon from '../../../assets/item/artefact/prismaticTideMirror.png';

const LIGHT_NAME = 'Gathered Light';
const SILVER_NAME = 'Quenched Silver';

const halveEachRound = (): NonNullable<Buff['onRoundEffects']> => [
  { kind: 'multiply', amount: { value: -0.5, stat: undefined, upgradeKey: 'retain' } },
];

const makeCounter = (name: string, counterIcon: string): Buff => ({
  vfxState: name === LIGHT_NAME ? mirrorLightState(icon) : mirrorSilverState(icon),
  name,
  icon: counterIcon,
  canStack: true,
  stats: undefined,
  onRoundEffects: halveEachRound(),
  stacks: 1,
});

const makeMirrorHeart = (heal: number): Buff => ({
  name: 'Mirror Heart',
  icon,
  canStack: false,
  stats: undefined,
  // The two grants are read by index so the Sublime stack harmonies move the
  // numbers the player actually sees; a hardcoded 1 would hide them.
  tooltip: `When you fully block damage to your health, gain {triggered.[0].buffSelf.amount} <name>${LIGHT_NAME}</name> and heal {triggered.[0].heal.amount}.<br/>When you take damage to your health, gain {triggered.[1].buffSelf.amount} <name>${SILVER_NAME}</name>.`,
  triggeredBuffEffects: [
    {
      trigger: 'blockDamage',
      effects: [
        {
          kind: 'buffSelf',
          buff: makeCounter(LIGHT_NAME, lightIcon),
          amount: { value: 1, stat: undefined, upgradeKey: 'lightStacks' },
        },
        {
          kind: 'heal',
          amount: {
            value: heal,
            stat: 'artefactpower',
            upgradeKey: 'mirrorHeartHealing',
          },
        },
      ],
    },
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'buffSelf',
          buff: makeCounter(SILVER_NAME, silverIcon),
          amount: { value: 1, stat: undefined, upgradeKey: 'silverStacks' },
        },
      ],
    },
  ],
  stacks: 1,
});

interface MirrorTuning {
  damage: number;
  barrier: number;
  perStack: number;
  slots: number;
}

const mirrorStrike = (tuning: MirrorTuning): ArtefactTechnique => {
  const percent = Math.round(tuning.perStack * 100);
  return {
    icon: strikeIcon,
    tooltip: `Deal {damage.amount} damage, increased by <num>+${percent}%</num> per <name>${LIGHT_NAME}</name>.<br/>Gain {barrier.amount} barrier, increased by <num>+${percent}%</num> per <name>${SILVER_NAME}</name>.`,
    effects: [
      {
        kind: 'damage',
        amount: {
          value: tuning.damage,
          stat: 'artefactpower',
          upgradeKey: 'damage',
          customScaling: { multiplier: tuning.perStack, scaling: LIGHT_NAME },
        },
      },
      {
        kind: 'barrier',
        amount: {
          value: tuning.barrier,
          stat: 'artefactpower',
          upgradeKey: 'barrier',
          customScaling: { multiplier: tuning.perStack, scaling: SILVER_NAME },
        },
      },
    ],
  };
};

const sublimeHarmonies: ArtefactItem['upgradeHarmonies'] = {
  forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
  alchemical: harmonyStatUpgrade('barrier', 'Artefact Technique Barrier'),
  enhancingEcho: harmonyStatUpgrade('mirrorHeartHealing', 'Mirror Heart Healing'),
  resonance: harmonyStacksStep('lightStacks', LIGHT_NAME, 13, {
    tooltip: 'Increase <name>{buff}</name> gained per hit by <num>{change}</num>',
  }),
  inscription: harmonyStacksStep('silverStacks', SILVER_NAME, 13, {
    tooltip: 'Increase <name>{buff}</name> gained per hit by <num>{change}</num>',
  }),
  // The step is stored as a fraction of the counter (-0.5 becomes -0.4), so the
  // player-facing percentage is written out rather than taken from `{change}`.
  eccentricDecree: harmonyStatStep('retain', 'Counter Retention', 13, {
    step: 0.1,
    tooltip: `Keep an extra <num>10%</num> of <name>${LIGHT_NAME}</name> and <name>${SILVER_NAME}</name> at the end of each round`,
  }),
};

const prismaticDescription =
  'A layer of clear crystal covers the silver face of this black bronze mirror. When you tilt it, coloured bands cross your reflection and collect along the rim. The grip stays cool against your palm, even as qi warms the channels carved into its back.';

const makeItem = (
  name: string,
  rarity: Rarity,
  tuning: MirrorTuning,
  heal: number,
): ArtefactItem => ({
  vfx: [illusionVfx],
  kind: 'artefact',
  techniques: Array.from({ length: tuning.slots }, () => mirrorStrike(tuning)),
  buffs: [{ buff: makeMirrorHeart(heal), buffStacks: { value: 1, stat: undefined } }],
  name,
  description: prismaticDescription,
  icon,
  stacks: 1,
  rarity,
  realm: 'lifeFlourishing',
  ...(rarity === 'incandescent' ? { upgradeHarmonies: sublimeHarmonies } : {}),
});

export const prismaticTideMirror = makeItem(
  'Prismatic Tide Mirror',
  'empowered',
  { damage: 0.28, barrier: 0.32, perStack: 0.24, slots: 8 },
  0.05,
);

export const prismaticTideMirrorPlus = makeItem(
  'Prismatic Tide Mirror+',
  'resplendent',
  { damage: 0.32, barrier: 0.36, perStack: 0.27, slots: 8 },
  0.06,
);

export const prismaticTideMirrorS = makeItem(
  'Prismatic Tide Mirror S',
  'incandescent',
  { damage: 0.36, barrier: 0.4, perStack: 0.3, slots: 8 },
  0.07,
);

export const prismaticTideMirrors = [
  prismaticTideMirror,
  prismaticTideMirrorPlus,
  prismaticTideMirrorS,
];
