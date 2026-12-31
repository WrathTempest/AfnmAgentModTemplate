import type { Buff, EnemyEntity, Technique } from '../../../types';
import { meridianGoldshard } from '../../items/material/meridianGoldshard';
import image from '../../../assets/monster/goldwalkerPlatekeeper.png';
import plateIcon from '../../../assets/monster/techniques/block2.png';
import strikeIcon from '../../../assets/monster/techniques/attack4.png';
import slamIcon from '../../../assets/monster/techniques/attackBig3.png';
import goldwalkerPlatekeeperOffensiveImageAsset from '../../../assets/monster/goldwalkerPlatekeeper-offensive.png';
import goldwalkerPlatekeeperHitImageAsset from '../../../assets/monster/goldwalkerPlatekeeper-hit.png';

const goldPlates: Buff = {
  name: 'Layered Gold Plates',
  icon: plateIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  additionalTooltip: 'When your barrier breaks, remove this buff for the rest of combat.',
  onCombatStartEffects: [{ kind: 'barrier', amount: { value: 0.5, stat: 'maxhp' } }],
  triggeredBuffEffects: [
    {
      trigger: 'barrierBroken',
      effects: [{ kind: 'negate' }],
    },
  ],
};
const replacePlates: Technique = {
  name: 'Repair Plating',
  icon: plateIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      condition: { kind: 'buff', buff: goldPlates, count: 1, mode: 'more' },
      amount: {
        value: 0.0625,
        stat: 'maxhp',
        max: { value: 0, stat: undefined, additiveEqn: 'max(0, floor(maxhp * 0.5) - barrier)' },
      },
    },
  ],
};
const strike: Technique = {
  name: 'Plated Fist',
  icon: strikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};
const slam: Technique = {
  name: 'Double Fist Slam',
  icon: slamIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      condition: { kind: 'buff', buff: goldPlates, count: 1, mode: 'more' },
      amount: { value: 2, stat: 'power' },
    },
    {
      kind: 'damage',
      condition: { kind: 'buff', buff: goldPlates, count: 1, mode: 'less' },
      amount: { value: 1, stat: 'power' },
    },
  ],
};

// Six baseline rounds of health, three of starting barrier, and a 3/8-round repair.
// Breaking the barrier permanently disables repair and halves the slam.
// Visuals: Goldwalker Platekeeper, squat broad gold humanoid, layered chest slabs, shield-like forearms, gold golem, plated guardian, armoured goldwalker
export const goldwalkerPlatekeeper: EnemyEntity = {
  name: 'Goldwalker Platekeeper',
  image,
  hitImage: { image: goldwalkerPlatekeeperHitImageAsset },
  offensiveImage: { image: goldwalkerPlatekeeperOffensiveImageAsset },
  imageScale: 1.7,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  statMultipliers: { power: 1.4 },
  spawnRoar: 'GrowlMinotaur',
  spawnCondition: { hpMult: 1, buffs: [goldPlates] },
  stances: [{ name: 'Press Forward', techniques: [strike, strike, slam, replacePlates] }],
  stanceRotation: [{ kind: 'single', stance: 'Press Forward' }],
  rotationOverrides: [],
  drops: [{ item: meridianGoldshard, chance: 1, amount: 1 }],
};
