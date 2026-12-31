import { pressureState } from '../../vfx/states/combatStates';
import { pressureVfx } from '../../vfx/signatures/gapProfiles';
import { ArtefactItem, ArtefactTechnique, Buff } from '../../../types';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import attackIcon from '../../../assets/item/artefact/techniques/icon10.png';
import icon from '../../../assets/item/artefact/voidPressureShard.png';

// Void Pressure Shard: crystallized void qi from the deepest chasm passages.
// At the start of combat, the shard holds 15/18/20 stacks of Void Pressure.
// Every artefact technique deals bonus damage that scales with remaining stacks.
// Stacks decay by 1 each round.
//
// The longer the fight runs, the weaker each strike becomes.
// Rewards ending fights fast, or opening with artefact-heavy rotations.
// Distinct from Void Resonance Shard (which builds and detonates) — this one starts full
// and bleeds down. Compressed burst from the chasm itself.

// ── Shared buff ──────────────────────────────────────────────────────────────

const voidPressure: Buff = {
  vfxState: pressureState(icon),
  name: 'Void Pressure',
  icon,
  canStack: true,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'add',
      amount: { value: -1, stat: undefined },
    },
  ],
  stacks: 1,
};

const outerBuff: Buff = {
  name: 'Void Pressure Shard',
  icon,
  canStack: false,
  stats: undefined,
  onCombatStartEffects: [
    {
      kind: 'buffSelf',
      buff: voidPressure,
      amount: { value: 15, stat: undefined },
    },
  ],
  stacks: 1,
};

const outerBuffPlus: Buff = {
  ...outerBuff,
  name: 'Void Pressure Shard+',
  onCombatStartEffects: [
    {
      kind: 'buffSelf',
      buff: voidPressure,
      amount: { value: 18, stat: undefined },
    },
  ],
};

const outerBuffS: Buff = {
  ...outerBuff,
  name: 'Void Pressure Shard S',
  onCombatStartEffects: [
    {
      kind: 'buffSelf',
      buff: voidPressure,
      amount: { value: 20, stat: undefined, upgradeKey: 'pressureStacks' },
    },
  ],
};

// ── Techniques ───────────────────────────────────────────────────────────────

function makeStrike(
  baseDamage: number,
  bonusPerStack: number,
  damageKey?: string,
): ArtefactTechnique {
  return {
    vfx: [pressureVfx],
    icon: attackIcon,
    tooltip: `Deal {[0].amount} damage, plus {[1].amount} per <name>${voidPressure.name}</name> stack.`,
    effects: [
      {
        kind: 'damage',
        amount: { value: baseDamage, stat: 'artefactpower', upgradeKey: damageKey },
      },
      {
        kind: 'damage',
        amount: {
          value: bonusPerStack,
          stat: 'artefactpower',
          scaling: voidPressure.name,
          upgradeKey: damageKey,
        },
      },
    ],
  };
}

const strike = makeStrike(0.4, 0.04);

const strikePlus = makeStrike(0.5, 0.05);

const strikeS = makeStrike(0.6, 0.06, 'damage');

// ── Items ────────────────────────────────────────────────────────────────────

const description =
  'An artefact forged from crystallized void material retrieved from the lowest reaches of the Shugou Chasm. Such materials are strange and hard to work, even for those few crafters skilled enough to manipulate such high realmed substances. It is often a whole team who forge these shards together to produce weapons to rival even the best of a sects ancestral relics.';

export const voidPressureShard: ArtefactItem = {
  kind: 'artefact',
  techniques: [strike, strike, strike, strike, strike, strike, strike],
  buffs: [{ buff: outerBuff, buffStacks: { value: 1, stat: undefined } }],
  name: 'Void Pressure Shard',
  description,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const voidPressureShardPlus: ArtefactItem = {
  kind: 'artefact',
  techniques: [strikePlus, strikePlus, strikePlus, strikePlus, strikePlus, strikePlus, strikePlus],
  buffs: [{ buff: outerBuffPlus, buffStacks: { value: 1, stat: undefined } }],
  name: 'Void Pressure Shard+',
  description,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const voidPressureShardS: ArtefactItem = {
  kind: 'artefact',
  techniques: [strikeS, strikeS, strikeS, strikeS, strikeS, strikeS, strikeS],
  buffs: [{ buff: outerBuffS, buffStacks: { value: 1, stat: undefined } }],
  name: 'Void Pressure Shard S',
  description,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    alchemical: harmonyStacksStep('pressureStacks', voidPressure.name, 3),
  },
};

export const voidPressureShards = [voidPressureShard, voidPressureShardPlus, voidPressureShardS];
