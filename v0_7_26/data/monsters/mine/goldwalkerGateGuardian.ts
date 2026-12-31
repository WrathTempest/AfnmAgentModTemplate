import type { Buff, EnemyEntity, Technique } from '../../../types';
import { meridianGoldshard } from '../../items/material/meridianGoldshard';
import image from '../../../assets/monster/goldwalkerGateGuardian.png';
import guardIcon from '../../../assets/monster/techniques/block3.png';
import strikeIcon from '../../../assets/monster/techniques/attack4.png';
import sweepIcon from '../../../assets/monster/techniques/attackBig2.png';
import commitIcon from '../../../assets/monster/techniques/attackBig3.png';
import recoverIcon from '../../../assets/monster/techniques/block2.png';
import goldwalkerGateGuardianOffensiveImageAsset from '../../../assets/monster/goldwalkerGateGuardian-offensive.png';
import goldwalkerGateGuardianHitImageAsset from '../../../assets/monster/goldwalkerGateGuardian-hit.png';

const overextended: Buff = {
  name: 'Overextended Blades',
  icon: sweepIcon,
  canStack: false,
  stacks: 1,
  stats: { vulnerability: { value: 40, stat: undefined } },
};
const barbedGuard: Buff = {
  name: 'Barbed Gold Guard',
  icon: guardIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip:
    'Each time you take damage, deal {triggered.damage.amount} damage to the attacker. Removed at the end of the round.',
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [{ kind: 'damage', amount: { value: 0.45, stat: 'power' } }],
    },
  ],
  onRoundEffects: [{ kind: 'negate' }],
};
const commit: Technique = {
  name: 'Commit the Blades',
  icon: commitIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1.8, stat: 'power' } },
    { kind: 'buffSelf', buff: overextended, amount: { value: 1, stat: undefined } },
  ],
};
const recover: Technique = {
  name: 'Withdraw the Blades',
  icon: recoverIcon,
  type: 'none',
  effects: [
    { kind: 'consumeSelf', buff: overextended, amount: { value: 1, stat: undefined } },
    { kind: 'barrier', amount: { value: 0.5, stat: 'power' } },
  ],
};
const guard: Technique = {
  name: 'Raise Barbed Guard',
  icon: guardIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: barbedGuard, amount: { value: 1, stat: undefined } }],
};
const strike: Technique = {
  name: 'Gold Spike Thrust',
  icon: strikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.75, stat: 'power' } }],
};
const sweep: Technique = {
  name: 'Sweeping Gold Blades',
  icon: sweepIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.7, stat: 'power' }, hits: { value: 2, stat: undefined } },
  ],
};

// Two guarded rounds punish repeated hits, followed by an assault and exposed recovery.
// Visuals: Goldwalker Gate Guardian, tall angular gold humanoid, crossed barbed forearms, jagged shoulder spikes, spiked golem, bladed guardian, goldwalker
export const goldwalkerGateGuardian: EnemyEntity = {
  name: 'Goldwalker Gate Guardian',
  image,
  hitImage: { image: goldwalkerGateGuardianHitImageAsset },
  offensiveImage: { image: goldwalkerGateGuardianOffensiveImageAsset },
  imageScale: 1.8,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong++++',
  statMultipliers: { hp: 1.2, power: 2.1 },
  spawnRoar: 'GrowlMinotaur',
  stances: [
    { name: 'Guard the Gate', techniques: [guard, strike, strike, strike] },
    { name: 'Leave the Guard', techniques: [sweep, strike, sweep, commit] },
    { name: 'Recover the Blades', techniques: [strike, strike, strike, recover] },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Guard the Gate' },
    { kind: 'single', stance: 'Guard the Gate' },
    { kind: 'single', stance: 'Leave the Guard' },
    { kind: 'single', stance: 'Recover the Blades' },
  ],
  rotationOverrides: [],
  drops: [{ item: meridianGoldshard, chance: 1, amount: 1 }],
};
