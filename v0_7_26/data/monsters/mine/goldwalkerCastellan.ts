import type { Buff, EnemyEntity, Technique } from '../../../types';
import { flag } from '../../../util/flag';
import image from '../../../assets/monster/goldwalkerCastellan.png';
import offensiveImage from '../../../assets/monster/goldwalkerCastellan-offensive.png';
import hitImage from '../../../assets/monster/goldwalkerCastellan-hit.png';
import strikeIcon from '../../../assets/monster/techniques/attack4.png';
import petrificationIcon from '../../../assets/monster/techniques/buffBig.png';
import slamIcon from '../../../assets/monster/techniques/attackBig3.png';
import shellIcon from '../../../assets/monster/techniques/block2.png';
import { castellanMeridianCore } from '../../items/breakthrough/meridianOpening';
import { meridianGoldshard } from '../../items/material/meridianGoldshard';

const goldenPetrification: Buff = {
  name: 'Golden Petrification',
  icon: petrificationIcon,
  canStack: true,
  stacks: 1,
  stats: {
    vulnerability: { value: 10, stat: undefined, scaling: 'stacks' },
    weakness: { value: 3, stat: undefined, scaling: 'stacks', max: { value: 60, stat: undefined } },
  },
};
const exposedCore: Buff = {
  name: 'Exposed Castellan Core',
  icon: shellIcon,
  canStack: false,
  stacks: 1,
  stats: { vulnerability: { value: 50, stat: undefined } },
  onRoundEffects: [{ kind: 'negate' }],
};
const goldenShell: Buff = {
  name: 'Castellan Gold Shell',
  icon: shellIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'At the start of combat, gain {combatStart.barrier.amount} barrier. When your barrier breaks, remove this buff.',
  // Preserve the shell's durability while increasing the health behind it.
  onCombatStartEffects: [{ kind: 'barrier', amount: { value: 0.1875, stat: 'maxhp' } }],
  triggeredBuffEffects: [
    {
      trigger: 'barrierBroken',
      effects: [{ kind: 'negate' }],
    },
  ],
};
const petrify: Technique = {
  name: 'Golden Petrification',
  icon: petrificationIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      condition: { kind: 'buff', buff: goldenShell, count: 1, mode: 'more' },
      buff: goldenPetrification,
      amount: { value: 1, stat: undefined },
    },
  ],
};
const strike: Technique = {
  name: 'Winch Fist',
  icon: strikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.7, stat: 'power' } }],
};
const slam: Technique = {
  name: 'Golden Chain Slam',
  icon: slamIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 3, stat: 'power' } }],
};
const expose: Technique = {
  name: 'Vent the Core',
  icon: shellIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: exposedCore, amount: { value: 1, stat: undefined } }],
};

// The intact shell follows the base Goldwalker's petrification and alternating heavy strike.
// Breaking it stops petrification and starts a four-round attack cycle with a vulnerable fourth round.
// Visuals: Goldwalker Castellan, towering gold-plated humanoid, mine winch fists, hanging chains, cracked amber chest, gold golem boss, goldwalker, gilded giant
export const goldwalkerCastellan: EnemyEntity = {
  name: 'Goldwalker Castellan',
  image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 2.4,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard++',
  battleLength: 'verylong++',
  statMultipliers: { hp: 4, power: 0.72 },
  spawnRoar: 'GrowlMinotaur',
  spawnCondition: { hpMult: 1, buffs: [goldenShell] },
  stances: [
    { name: 'Petrifying Shell', techniques: [petrify, strike, strike, strike] },
    { name: 'Petrifying Slam', techniques: [petrify, strike, strike, slam] },
    { name: 'Chain Assault', techniques: [strike, strike, strike, strike] },
    { name: 'Heavy Chain Assault', techniques: [strike, strike, strike, slam] },
    { name: 'Exposed Core', techniques: [expose, strike, strike, strike] },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Petrifying Shell', condition: `${flag(goldenShell.name)} > 0` },
    { kind: 'single', stance: 'Petrifying Slam', condition: `${flag(goldenShell.name)} > 0` },
    { kind: 'single', stance: 'Chain Assault', condition: `${flag(goldenShell.name)} == 0` },
    { kind: 'single', stance: 'Chain Assault', condition: `${flag(goldenShell.name)} == 0` },
    { kind: 'single', stance: 'Heavy Chain Assault', condition: `${flag(goldenShell.name)} == 0` },
    { kind: 'single', stance: 'Exposed Core', condition: `${flag(goldenShell.name)} == 0` },
  ],
  rotationOverrides: [],
  drops: [
    { item: castellanMeridianCore, chance: 1, amount: 1 },
    { item: meridianGoldshard, chance: 1, amount: 1 },
  ],
};
