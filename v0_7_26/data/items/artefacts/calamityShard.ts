import { calamityState } from '../../vfx/states/combatStates';
import { calamityVfx } from '../../vfx/signatures/gapProfiles';
import { ArtefactItem, ArtefactTechnique } from '../../../types';
import { Buff } from '../../../types/buff';
import { TechniqueEffect } from '../../../types/technique';
import { flag } from '../../../util/flag';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/artefact/calamityShard.png';
import charge1Icon from '../../../assets/item/artefact/techniques/icon3.png';
import charge2Icon from '../../../assets/item/artefact/techniques/icon13.png';

// ── Shared tooltips ───────────────────────────────────────────────────────────

const surgeCritTooltip = `
  Artefact Power: {artefactpower}{artefactpower.scaling}.<br/>
  Crit Multiplier: {critmultiplier} when you have at least <num>18</num> stacks.
`;

const surgeDamageBoostTooltip = `
  Artefact Power: {artefactpower}{artefactpower.scaling}.<br/>
  Crit Multiplier: {critmultiplier} when you have at least <num>18</num> stacks.<br/>
  Damage Boost: {damageBoost} when you have at least <num>28</num> stacks.
`;

// ── Builders ──────────────────────────────────────────────────────────────────

function makeSurge(
  name: string,
  stats: NonNullable<Buff['stats']>,
  maxStacks: number,
  statsTooltip?: string,
): Buff {
  const buff: Buff = {
    vfxState: calamityState(icon),
    name,
    icon: icon,
    canStack: true,
    maxStacks,
    stats,
    tooltip: 'Gain <num>1</num> stack each time you land a critical hit.',
    triggeredBuffEffects: [
      { trigger: 'critDamage', effects: [{ kind: 'add', amount: { value: 1, stat: undefined } }] },
    ],
    stacks: 1,
  };
  if (statsTooltip !== undefined) {
    buff.statsTooltip = statsTooltip;
  }
  return buff;
}

function makeMark(name: string, vulnerability: number): Buff {
  return {
    name,
    icon: charge2Icon,
    canStack: true,
    stats: {
      vulnerability: {
        value: vulnerability,
        stat: undefined,
        scaling: 'stacks',
        upgradeKey: 'markVuln',
      },
    },
    stacks: 1,
  };
}

function makeFracture(name: string, weakness: number): Buff {
  return {
    name,
    icon: charge2Icon,
    canStack: true,
    stats: {
      weakness: { value: weakness, stat: undefined, scaling: 'stacks', upgradeKey: 'fractureWeak' },
    },
    stacks: 1,
  };
}

function makeSurgeStrike(surge: Buff, thresholds: number[]): ArtefactTechnique {
  const thresholdEffects = thresholds.map<TechniqueEffect>((count) => ({
    kind: 'damage',
    amount: { value: 0.3, stat: 'artefactpower', upgradeKey: 'damage' },
    condition: { kind: 'buff', buff: surge, count, mode: 'more' },
  }));
  const thresholdList = thresholds.map((t) => `<num>${t}</num>`).join(', ');
  const tooltip =
    thresholds.length === 0
      ? 'Deal {[0].amount} damage.'
      : `Deal {[0].amount} damage.<br/>Hits again at ${thresholdList} <name>${surge.name}</name> stacks.`;
  return {
    vfx: [calamityVfx],
    icon: charge1Icon,
    tooltip,
    effects: [
      { kind: 'damage', amount: { value: 0.3, stat: 'artefactpower', upgradeKey: 'damage' } },
      ...thresholdEffects,
    ],
  };
}

function makeCalamityBurst(
  surge: Buff,
  mark: Buff,
  damage: number,
  fracture?: Buff,
  fractureThresholds?: number[],
): ArtefactTechnique {
  const fractureEffects =
    fracture && fractureThresholds
      ? fractureThresholds.map<TechniqueEffect>((count) => ({
          kind: 'buffTarget',
          buff: fracture,
          amount: { value: 1, stat: undefined },
          condition: { kind: 'buff', buff: surge, count, mode: 'more' },
        }))
      : [];
  let tooltip = `Deal {[0].amount} damage.<br/>At <num>8</num> <name>${surge.name}</name> stacks: inflict <name>${mark.name}</name>.`;
  if (fracture && fractureThresholds && fractureThresholds.length > 0) {
    const fractureList = fractureThresholds.map((t) => `<num>${t}</num>`).join(', ');
    tooltip += `<br/>At ${fractureList} <name>${surge.name}</name> stacks: inflict <name>${fracture.name}</name>.`;
  }
  return {
    vfx: [calamityVfx],
    icon: charge2Icon,
    tooltip,
    effects: [
      { kind: 'damage', amount: { value: damage, stat: 'artefactpower', upgradeKey: 'damage' } },
      {
        kind: 'buffTarget',
        buff: mark,
        amount: { value: 1, stat: undefined },
        condition: { kind: 'buff', buff: surge, count: 8, mode: 'more' },
      },
      ...fractureEffects,
    ],
  };
}

const calamityHarmonies = {
  forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
  alchemical: harmonyStatUpgrade('markVuln', 'Calamity Mark Vulnerability'),
  inscription: harmonyStatUpgrade('fractureWeak', 'Calamity Fracture Weakness'),
  resonance: harmonyStatUpgrade('power', 'Calamity Surge Power'),
};

// ── Tier II (Meridian Opening) ────────────────────────────────────────────────

const surgeII: Buff = makeSurge(
  'Calamity Surge',
  {
    artefactpower: { value: 0.03, stat: 'artefactpower', scaling: 'stacks', upgradeKey: 'power' },
  },
  40,
);
const markII: Buff = makeMark('Calamity Mark', 5);
const surgeStrikeII: ArtefactTechnique = makeSurgeStrike(surgeII, [15]);
const burstII: ArtefactTechnique = makeCalamityBurst(surgeII, markII, 0.3);

export const calamityShard: ArtefactItem = {
  kind: 'artefact',
  techniques: [surgeStrikeII, surgeStrikeII, surgeStrikeII, burstII],
  buffs: [{ buff: surgeII, buffStacks: { value: 1, stat: undefined } }],
  name: 'Calamity Shard (II)',
  description:
    'A shard recovered from a shattered judgment formation, the kind assembled to execute cultivators who had grown too dangerous to imprison. Whatever function it served before breaking is unclear. What is clear is that it responds to precise strikes, growing heavier with each decisive blow. Continued refinement seems possible.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

// ── Tier III (Qi Condensation) ────────────────────────────────────────────────

const surgeIII: Buff = makeSurge(
  'Calamity Surge (III)',
  {
    artefactpower: { value: 0.03, stat: 'artefactpower', scaling: 'stacks', upgradeKey: 'power' },
    critmultiplier: { value: 25, stat: undefined, eqn: `${flag('Calamity Surge (III)')} >= 18` },
  },
  40,
  surgeCritTooltip,
);
const markIII: Buff = makeMark('Calamity Mark (III)', 6);
const fractureIII: Buff = makeFracture('Calamity Fracture (III)', 1);
const surgeStrikeIII: ArtefactTechnique = makeSurgeStrike(surgeIII, [15]);
const burstIII: ArtefactTechnique = makeCalamityBurst(surgeIII, markIII, 0.3, fractureIII, [20]);

export const calamityShardII: ArtefactItem = {
  kind: 'artefact',
  techniques: [surgeStrikeIII, surgeStrikeIII, surgeStrikeIII, surgeStrikeIII, burstIII],
  buffs: [{ buff: surgeIII, buffStacks: { value: 1, stat: undefined } }],
  name: 'Calamity Shard (III)',
  description:
    'A shard recovered from a shattered judgment formation, the kind assembled to execute cultivators who had grown too dangerous to imprison. The original formation patterns have been partially re-established. Those on the receiving end find their defences fraying at a pace they cannot account for. Continued refinement seems possible.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  upgradedFrom: calamityShard,
  minimumPotential: 4,
  upgradeHarmonies: calamityHarmonies,
};

// ── Tier IV (Core Formation) ──────────────────────────────────────────────────

const surgeIV: Buff = makeSurge(
  'Calamity Surge (IV)',
  {
    artefactpower: { value: 0.03, stat: 'artefactpower', scaling: 'stacks', upgradeKey: 'power' },
    critmultiplier: { value: 35, stat: undefined, eqn: `${flag('Calamity Surge (IV)')} >= 18` },
  },
  40,
  surgeCritTooltip,
);
const markIV: Buff = makeMark('Calamity Mark (IV)', 10);
const fractureIV: Buff = makeFracture('Calamity Fracture (IV)', 1);
const surgeStrikeIV: ArtefactTechnique = makeSurgeStrike(surgeIV, [15, 30]);
const burstIV: ArtefactTechnique = makeCalamityBurst(surgeIV, markIV, 0.3, fractureIV, [20, 40]);

export const calamityShardIII: ArtefactItem = {
  kind: 'artefact',
  techniques: [surgeStrikeIV, surgeStrikeIV, surgeStrikeIV, surgeStrikeIV, surgeStrikeIV, burstIV],
  buffs: [{ buff: surgeIV, buffStacks: { value: 1, stat: undefined } }],
  name: 'Calamity Shard (IV)',
  description:
    'A shard recovered from a shattered judgment formation, the kind assembled to execute cultivators who had grown too dangerous to imprison. Further work has uncovered a second layer of the formation. The shard stores precise strikes as before, but deeper channels have opened, and a cultivator struck enough times finds their strength leaving them, not just their guard. Continued refinement seems possible.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradedFrom: calamityShardII,
  minimumPotential: 5,
  upgradeHarmonies: calamityHarmonies,
};

// ── Tier V (Pillar Creation) ──────────────────────────────────────────────────

const surgeV: Buff = makeSurge(
  'Calamity Surge (V)',
  {
    artefactpower: { value: 0.03, stat: 'artefactpower', scaling: 'stacks', upgradeKey: 'power' },
    critmultiplier: { value: 35, stat: undefined, eqn: `${flag('Calamity Surge (V)')} >= 18` },
    damageBoost: { value: 10, stat: undefined, eqn: `${flag('Calamity Surge (V)')} >= 28` },
  },
  60,
  surgeDamageBoostTooltip,
);
const markV: Buff = makeMark('Calamity Mark (V)', 11);
const fractureV: Buff = makeFracture('Calamity Fracture (V)', 1);
const surgeStrikeV: ArtefactTechnique = makeSurgeStrike(surgeV, [15, 30, 45]);
const burstV: ArtefactTechnique = makeCalamityBurst(surgeV, markV, 0.3, fractureV, [20, 40, 60]);

export const calamityShardIV: ArtefactItem = {
  kind: 'artefact',
  techniques: [
    surgeStrikeV,
    surgeStrikeV,
    surgeStrikeV,
    surgeStrikeV,
    surgeStrikeV,
    surgeStrikeV,
    burstV,
  ],
  buffs: [{ buff: surgeV, buffStacks: { value: 1, stat: undefined } }],
  name: 'Calamity Shard (V)',
  description:
    'A shard recovered from a shattered judgment formation, the kind assembled to execute cultivators who had grown too dangerous to imprison. This was not built to win fights, it was built to dismantle cultivators methodically over the course of an engagement. Enough precise strikes and it starts offering something back to the wielder. Continued refinement seems possible.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradedFrom: calamityShardIII,
  minimumPotential: 6,
  upgradeHarmonies: calamityHarmonies,
};

// ── Tier VI (Life Flourishing) ────────────────────────────────────────────────

const surgeVI: Buff = makeSurge(
  'Calamity Surge (VI)',
  {
    artefactpower: { value: 0.04, stat: 'artefactpower', scaling: 'stacks', upgradeKey: 'power' },
    critmultiplier: { value: 45, stat: undefined, eqn: `${flag('Calamity Surge (VI)')} >= 18` },
    damageBoost: { value: 15, stat: undefined, eqn: `${flag('Calamity Surge (VI)')} >= 28` },
  },
  80,
  surgeDamageBoostTooltip,
);
const markVI: Buff = makeMark('Calamity Mark (VI)', 12);
const fractureVI: Buff = makeFracture('Calamity Fracture (VI)', 1);
const surgeStrikeVI: ArtefactTechnique = makeSurgeStrike(surgeVI, [15, 30, 45]);
const burstVI: ArtefactTechnique = makeCalamityBurst(
  surgeVI,
  markVI,
  0.3,
  fractureVI,
  [20, 40, 60, 80],
);

export const calamityShardV: ArtefactItem = {
  kind: 'artefact',
  techniques: [
    surgeStrikeVI,
    surgeStrikeVI,
    surgeStrikeVI,
    surgeStrikeVI,
    surgeStrikeVI,
    surgeStrikeVI,
    surgeStrikeVI,
    burstVI,
  ],
  buffs: [{ buff: surgeVI, buffStacks: { value: 1, stat: undefined } }],
  name: 'Calamity Shard (VI)',
  description:
    'A shard recovered from a shattered judgment formation, the kind assembled to execute cultivators who had grown too dangerous to imprison. Now fully restored, every precise strike feeds the next, until the formation is doing the execution it was always designed for.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradedFrom: calamityShardIV,
  minimumPotential: 7,
  upgradeHarmonies: calamityHarmonies,
};

// ── Export ────────────────────────────────────────────────────────────────────

export const calamityShards = [
  calamityShard,
  calamityShardII,
  calamityShardIII,
  calamityShardIV,
  calamityShardV,
];
