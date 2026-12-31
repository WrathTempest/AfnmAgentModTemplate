import { Buff, EnemyEntity, Technique } from '../../../../types';
import { flag } from '../../../../util/flag';

import crownIcon from '../../../../assets/techniques/buffs/MergedFlame.png';
import strikeIcon from '../../../../assets/monster/techniques/attack3.png';
import bigStrikeIcon from '../../../../assets/monster/techniques/attackBig2.png';
import relightIcon from '../../../../assets/monster/techniques/buff5.png';
import imageAsset from '../../../../assets/monster/WickLord.png';
import offensiveImageAsset from '../../../../assets/monster/WickLord-offensive.png';

// Archetype: Guardian Shell
// Concept: The Wick Lord wears a crown of seven lit wicks. The crown
// intercepts most damage the player deals, soaking it on its own HP pool.
// While the crown burns, the Lord chips away with steady flame strikes. Once
// the crown is broken, he panics and rains heavy fire. Periodically he can
// Relight the Crown to summon it back. Counterplay: out-burst the crown's
// HP, or pierce it with disruption damage before he relights.

const crownOfWicks: Buff = {
  name: 'Crown of Seven Wicks',
  icon: crownIcon,
  canStack: false,
  stats: undefined,
  guardianIntercept: {
    percent: { value: 70, stat: undefined },
    maxHp: { value: 1, stat: 'maxhp' },
  },
  stacks: 1,
  combatImage: { image: crownIcon, position: 'guardian' },
};

const wickStrike: Technique = {
  name: 'Wick Strike',
  icon: strikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};

const sevenfoldFire: Technique = {
  name: 'Sevenfold Fire',
  icon: bigStrikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2, stat: 'power' } }],
};

const relightCrown: Technique = {
  name: 'Relight the Crown',
  icon: relightIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: crownOfWicks, amount: { value: 1, stat: undefined } }],
};

// Visuals: Wick Lord, a tall regal figure of dripping black tallow, a crown of seven lit wicks rising from the skull, robes that slowly run downward into puddles, hollow eyes that glow orange, wick lord, candle king, tallow lord
export const wickLord: EnemyEntity = {
  name: 'Wick Lord',
  image: imageAsset,
  offensiveImage: { image: offensiveImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  difficulty: 'veryhard++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'crowned',
      techniques: [
        wickStrike,
        wickStrike,
        wickStrike,
        wickStrike,
        wickStrike,
        wickStrike,
        wickStrike,
      ],
    },
    {
      name: 'unguarded',
      techniques: [
        sevenfoldFire,
        wickStrike,
        sevenfoldFire,
        sevenfoldFire,
        wickStrike,
        sevenfoldFire,
        relightCrown,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'crowned' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(crownOfWicks.name)} == 0`,
      stance: 'unguarded',
      repeatable: true,
    },
  ],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...crownOfWicks }],
  },
  shardMult: 0,
  drops: [],
};
