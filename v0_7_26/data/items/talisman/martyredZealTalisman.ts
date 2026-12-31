import { Buff, BuffEffect, RecipeHarmonyType, TalismanItem } from '../../../types';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/talisman/martyredZealTalisman.png';

// Before each technique the buff deals True Damage equal to the bearer's current
// barrier and temporary health, so any harmony that boosts barrier or converts
// overheal into barrier would directly self-kill the bearer. Restrict the
// random drop roll to harmonies whose talisman stat is non-barrier.
const martyredZealDropHarmonies: RecipeHarmonyType[] = [
  'eccentricDecree',
  'forge',
  'formless',
  'inscription',
  'resonance',
];

const makeMartyredZealBuff = (
  power: number,
  protection: number,
  reduction: number,
  damageBoost?: number,
  healing?: number,
): Buff => {
  const effects: BuffEffect[] = [
    {
      kind: 'damageSelf',
      condition: { kind: 'condition', condition: 'barrier > 0 || temphp > 0' },
      amount: { value: 1, stat: undefined, eqn: 'barrier + temphp' },
      damageType: 'true',
    },
  ];

  if (healing) {
    effects.push({
      kind: 'heal',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'equal',
        count: 50,
      },
      amount: { value: 0.5, stat: 'power' },
    });
  }

  let tooltip = `Gain {triggered.add.amount.stacks} each time you take damage to your health, and reduce the damage by <num>${reduction}%</num>.<br/>When combat begins, lose all barrier. Before each technique, take <name>True Damage</name> equal to your current barrier and temporary health.`;

  if (healing) {
    tooltip = `Gain {triggered.add.amount.stacks} each time you take damage to your health, and reduce the damage by <num>${reduction}%</num>. At <num>50</num> stacks, each technique also heals you for {heal.amount}.<br/>When combat begins, lose all barrier. Before each technique, take <name>True Damage</name> equal to your current barrier and temporary health.`;
  }

  return {
    name: 'Martyred Zeal',
    icon,
    canStack: true,
    maxStacks: 50,
    stats: {
      power: { value: power, stat: 'power', scaling: 'stacks', upgradeKey: 'power' },
      protection: {
        value: protection,
        stat: undefined,
        scaling: 'stacks',
        upgradeKey: 'protection',
      },
      damageBoost: damageBoost
        ? { value: damageBoost, stat: undefined, scaling: 'stacks' }
        : undefined,
    },
    tooltip: tooltip,
    // The barrier the bearer's Meridians pre-fill at combat start would be
    // turned straight into True Damage by beforeTechniqueEffects below, so the
    // bearer opens every fight with none. Same reasoning as the harmony
    // restriction above.
    removeBarrierOnCombatStart: true,
    damageInterceptorEffects: [
      {
        damageModifier: { kind: 'reduce', percent: reduction, cantUpgrade: true },
      },
    ],
    beforeTechniqueEffects: effects,
    triggeredBuffEffects: [
      {
        trigger: 'takeDamage',
        effects: [{ kind: 'add', amount: { value: 1, stat: undefined, upgradeKey: 'stackGain' } }],
      },
    ],
    stacks: 1,
  };
};

const martyredZealHarmonies: TalismanItem['upgradeHarmonies'] = {
  eccentricDecree: harmonyStatUpgrade('power', 'Power', {
      tooltip: 'Increase <name>Power</name> gained per stack by <num>{change}%</num>',
    }),
  forge: harmonyStatUpgrade('protection', 'Protection', {
      tooltip: 'Increase <name>Protection</name> gained per stack by <num>{change}%</num>',
    }),
  resonance: harmonyStatStep('stackGain', 'Martyred Zeal', 13, {
      step: 1,
      tooltip: 'Increase stacks gained when you take damage by <num>{change}</num>',
    }),
};

// ── Tier I (Meridian Opening) ─────────────────────────────────────────────────

const martyredZealI: Buff = makeMartyredZealBuff(0.03, 2, 25);

export const martyredZealTalisman: TalismanItem = {
  kind: 'talisman',
  buffs: [{ buff: martyredZealI, buffStacks: { value: 1, stat: undefined } }],
  name: 'Martyred Zeal Talisman',
  description:
    "Cut from dense, yellowed bone, the talisman is etched on every face in fine, even formation lines that took real care to set. No ward inscription appears anywhere in the carving. A cultivator's name is scratched into the base, the characters worn past reading but pressed deep enough that they raise under a thumbnail. The formation gives back heat, low and constant, that spikes the moment force comes through to the bearer. Continued refinement seems possible.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
  dropHarmonies: martyredZealDropHarmonies,
};

// ── Tier II (Qi Condensation) ─────────────────────────────────────────────────

const martyredZealII: Buff = makeMartyredZealBuff(0.04, 2, 25);

export const martyredZealTalismanII: TalismanItem = {
  kind: 'talisman',
  buffs: [{ buff: martyredZealII, buffStacks: { value: 1, stat: undefined } }],
  name: 'Martyred Zeal Talisman (II)',
  displayName: 'Martyred Zeal Talisman (III)',
  description:
    "The bone at this grade has gone denser than bone by rights should be, the material packed with qi resin pressed into every groove of the formation. The warmth in the hand is immediate, and the spike on impact runs deeper, not just heat but a brief, located pressure. The maker's name is still scratched into the base, still unreadable. Continued refinement seems possible.",
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  upgradedFrom: martyredZealTalisman,
  minimumPotential: 4,
  upgradeHarmonies: martyredZealHarmonies,
  dropHarmonies: martyredZealDropHarmonies,
};

// ── Tier III (Core Formation) ─────────────────────────────────────────────────

const martyredZealIII: Buff = makeMartyredZealBuff(0.04, 2, 25, 0.5);

export const martyredZealTalismanIII: TalismanItem = {
  kind: 'talisman',
  buffs: [{ buff: martyredZealIII, buffStacks: { value: 1, stat: undefined } }],
  name: 'Martyred Zeal Talisman (III)',
  displayName: 'Martyred Zeal Talisman (IV)',
  description:
    'At this grade the formation has been rebuilt over the base, the new linework finer, set into material that has taken on a faint amber through the surface. The warmth is no longer contingent on impact. It sits at the palm without prompting, a low and even heat that holds. The name in the base is still present, still worn too flat to read. Continued refinement seems possible.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradedFrom: martyredZealTalismanII,
  minimumPotential: 5,
  upgradeHarmonies: martyredZealHarmonies,
  dropHarmonies: martyredZealDropHarmonies,
};

// ── Tier IV (Pillar Creation) ─────────────────────────────────────────────────

const martyredZealIV: Buff = makeMartyredZealBuff(0.05, 2, 25, 0.6);

export const martyredZealTalismanIV: TalismanItem = {
  kind: 'talisman',
  buffs: [{ buff: martyredZealIV, buffStacks: { value: 1, stat: undefined } }],
  name: 'Martyred Zeal Talisman (IV)',
  displayName: 'Martyred Zeal Talisman (V)',
  description:
    'Built from three fragments of bone, jointed and sealed at hairline seams, the piece carries the formation across every face without interruption. It has the density of something worked over many times, and the warmth is even and immediate across the whole surface. On impact, rather than spiking, the heat spreads, a pressure that fills the hand before it fades. The name scratched into the original fragment sits in the rim, still worn but almost readable now. Continued refinement seems possible.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradedFrom: martyredZealTalismanIII,
  minimumPotential: 6,
  upgradeHarmonies: martyredZealHarmonies,
  dropHarmonies: martyredZealDropHarmonies,
};

// ── Tier V (Life Flourishing) ─────────────────────────────────────────────────

const martyredZealV: Buff = makeMartyredZealBuff(0.05, 2, 25, 0.6, 0.5);

export const martyredZealTalismanV: TalismanItem = {
  kind: 'talisman',
  buffs: [{ buff: martyredZealV, buffStacks: { value: 1, stat: undefined } }],
  name: 'Martyred Zeal Talisman (V)',
  displayName: 'Martyred Zeal Talisman (VI)',
  description:
    'Amber through every face, the bone at this grade has been worked past the point where it looks or feels like bone. The formation lines, rebuilt across each prior refinement, have merged into a single continuous structure that covers both surfaces. The warmth is constant and does not vary. The name in the rim, scratched in by the original maker and worn almost flat through each refinement, is legible here. The inscription is a single character. It means forward.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradedFrom: martyredZealTalismanIV,
  minimumPotential: 7,
  upgradeHarmonies: martyredZealHarmonies,
  dropHarmonies: martyredZealDropHarmonies,
};

// ── Export ────────────────────────────────────────────────────────────────────

export const martyredZealTalismans = [
  martyredZealTalisman,
  martyredZealTalismanII,
  martyredZealTalismanIII,
  martyredZealTalismanIV,
  martyredZealTalismanV,
];
