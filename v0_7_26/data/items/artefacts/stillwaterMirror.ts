import { mirrorLightState, mirrorSilverState } from '../../vfx/states/combatStates';
import { illusionVfx } from '../../vfx/techniques/illusion';
import { ArtefactItem, ArtefactTechnique, Buff, Rarity, Realm } from '../../../types';
import {
  harmonyStacksStep,
  harmonyStatStep,
  harmonyStatUpgrade,
} from '../../../util/harmonyUpgradeHelpers';

import strikeIcon from '../../../assets/item/artefact/techniques/icon11.png';
import lightIcon from '../../../assets/item/artefact/techniques/icon3.png';
import silverIcon from '../../../assets/item/artefact/techniques/icon10.png';
import icon from '../../../assets/item/artefact/stillwaterMirror.png';

/* ------------------------------------------------------------------------- *
 * The Shen Henda arena's own artefact, handed to bracket winners.
 *
 * Every other artefact in the game acts only in its own slots. This one is the
 * first that answers being hit. Mirror Heart listens on the two halves of the
 * damage pipeline's own verdict (see the tail of dealDamage):
 *
 *  - `blockDamage` fires on the defender when the blow ended at zero, so the
 *    mirror held. Nothing else in the game listens to it.
 *  - `takeDamage` fires on the defender when damage reached health, so the
 *    mirror split.
 *
 * The engine fires exactly one of the pair per blow, so a bout sorts itself
 * with no counting of its own.
 *
 * Both counters feed the SAME repeating slot, which does a small amount of
 * damage and a small amount of barrier. They feed opposite halves of it, and
 * they cross over: a blow you turned sharpens the damage, a blow that landed
 * thickens the guard. So the mirror leans against whichever way the bout is
 * going, and a fighter who is winning the exchange is rewarded with offence
 * while one who is losing it is rewarded with cover.
 *
 * Half of each counter is lost at the end of every round, so neither half runs
 * away over a long bout. What the mirror pays out is what the last round or two
 * of exchanges actually looked like.
 * ------------------------------------------------------------------------- */

const LIGHT_NAME = 'Gathered Light';
const SILVER_NAME = 'Quenched Silver';

/**
 * Both counters shed half of themselves at the end of the round. Tagged for the
 * Sublime `retain` harmony, which trims the loss (-0.5 toward 0) rather than
 * touching the gain. The walk only upgrades `value`/`amount`/`stacks`/`count`
 * fields, which is why the knob lives here and not on the strike's
 * `customScaling.multiplier`.
 *
 * Built fresh per counter so the two never share one array by reference.
 */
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

/**
 * The listener. One buff, one trigger per outcome the pipeline can reach.
 * Built per item so a harmony walk over one mirror cannot reach another's.
 */
const makeMirrorHeart = (): Buff => ({
  name: 'Mirror Heart',
  icon,
  canStack: false,
  stats: undefined,
  // The two grants are read by index so the Sublime stack harmonies move the
  // numbers the player actually sees; a hardcoded 1 would hide them.
  tooltip: `When you fully block damage to your health, gain {triggered.[0].buffSelf.amount} <name>${LIGHT_NAME}</name>.<br/>When you take damage to your health, gain {triggered.[1].buffSelf.amount} <name>${SILVER_NAME}</name>.`,
  triggeredBuffEffects: [
    {
      trigger: 'blockDamage',
      effects: [
        {
          kind: 'buffSelf',
          buff: makeCounter(LIGHT_NAME, lightIcon),
          amount: { value: 1, stat: undefined, upgradeKey: 'lightStacks' },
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
  /** Base damage before Gathered Light. */
  damage: number;
  /** Base barrier before Quenched Silver. */
  barrier: number;
  /** Fraction each stack adds to its own half. */
  perStack: number;
  slots: number;
}

/** The only slot the mirror has. Small on both halves until the bout feeds it. */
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

/**
 * Sublime-only. The two stack grants and the round-end retention are the
 * mirror's defining knobs, so each sits on the widest step:
 * a second stack per blow doubles the feed, and every point of retention
 * carries more of the bout into the next round.
 */
const sublimeHarmonies: ArtefactItem['upgradeHarmonies'] = {
  forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
  alchemical: harmonyStatUpgrade('barrier', 'Artefact Technique Barrier'),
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

const DESCRIPTION =
  'A disc of black bronze the width of a spread hand, its face polished until it holds a reflection as flat and cold as standing water. The back is cast with a ring of overlapping waves, and the rim carries a lip deep enough to hook two fingers through. Struck hard, it rings a long low note that takes several breaths to fade. Duellists on the Shen Henda sand carry it on the off hand, and the arena polishers work the face down after each contest to lift the marks out of the silver.';

const makeItem = (
  realm: Realm,
  // The full display name, passed as a literal by each caller rather than
  // composed here from a suffix and the realm's tier. A name built by template
  // literal is invisible to the static translation extractor, so it never
  // reaches template.json and ships in English in every language.
  name: string,
  rarity: Rarity,
  tuning: MirrorTuning,
): ArtefactItem => ({
  vfx: [illusionVfx],
  kind: 'artefact',
  techniques: Array.from({ length: tuning.slots }, () => mirrorStrike(tuning)),
  buffs: [{ buff: makeMirrorHeart(), buffStacks: { value: 1, stat: undefined } }],
  name,
  description: DESCRIPTION,
  icon,
  stacks: 1,
  rarity,
  realm,
  ...(rarity === 'incandescent' ? { upgradeHarmonies: sublimeHarmonies } : {}),
});

const qcTuning: MirrorTuning = { damage: 0.15, barrier: 0.18, perStack: 0.15, slots: 5 };
const qcTuningPlus: MirrorTuning = { damage: 0.18, barrier: 0.21, perStack: 0.18, slots: 5 };

const cfTuning: MirrorTuning = { damage: 0.2, barrier: 0.24, perStack: 0.18, slots: 6 };
const cfTuningPlus: MirrorTuning = { damage: 0.24, barrier: 0.28, perStack: 0.21, slots: 6 };
const cfTuningS: MirrorTuning = { damage: 0.28, barrier: 0.32, perStack: 0.24, slots: 6 };

export const stillwaterMirrorIII = makeItem(
  'qiCondensation',
  'Stillwater Mirror (III)',
  'empowered',
  qcTuning,
);
export const stillwaterMirrorIIIPlus = makeItem(
  'qiCondensation',
  'Stillwater Mirror+ (III)',
  'resplendent',
  qcTuningPlus,
);

export const stillwaterMirrorIV = makeItem(
  'coreFormation',
  'Stillwater Mirror (IV)',
  'empowered',
  cfTuning,
);
export const stillwaterMirrorIVPlus = makeItem(
  'coreFormation',
  'Stillwater Mirror+ (IV)',
  'resplendent',
  cfTuningPlus,
);
/** Sublime is Core Formation only, matching the rest of the artefact line. */
export const stillwaterMirrorIVS = makeItem(
  'coreFormation',
  'Stillwater Mirror S (IV)',
  'incandescent',
  cfTuningS,
);

export const stillwaterMirrorUV: ArtefactItem = {
  ...makeItem('pillarCreation', 'Stillwater Mirror U (V)', 'resplendent', {
    ...cfTuningS,
    slots: 7,
  }),
  upgradedFrom: stillwaterMirrorIVS,
  upgradeHarmonies: stillwaterMirrorIVS.upgradeHarmonies,
};

/** The mirror a bracket of this realm pays out. */
export const stillwaterMirrorMap: Partial<Record<Realm, ArtefactItem>> = {
  qiCondensation: stillwaterMirrorIII,
  coreFormation: stillwaterMirrorIV,
};

/** The perfect-craft counterpart of {@link stillwaterMirrorMap}. */
export const stillwaterMirrorPlusMap: Partial<Record<Realm, ArtefactItem>> = {
  qiCondensation: stillwaterMirrorIIIPlus,
  coreFormation: stillwaterMirrorIVPlus,
};

/** The sublime-craft counterpart of {@link stillwaterMirrorMap}. Core Formation only. */
export const stillwaterMirrorSMap: Partial<Record<Realm, ArtefactItem>> = {
  coreFormation: stillwaterMirrorIVS,
};

export const stillwaterMirrors = [
  stillwaterMirrorIII,
  stillwaterMirrorIIIPlus,
  stillwaterMirrorIV,
  stillwaterMirrorIVPlus,
  stillwaterMirrorIVS,
  stillwaterMirrorUV,
];
