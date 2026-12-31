import { Buff, EnemyEntity, Technique } from '../../../../types';
import { flag } from '../../../../util/flag';

import undyingIcon from '../../../../assets/techniques/buffs/WanderingFlame.png';
import lostStrikeIcon from '../../../../assets/monster/techniques/attack8.png';
import dissolutionIcon from '../../../../assets/monster/techniques/attackBig4.png';
import unboundIcon from '../../../../assets/monster/techniques/attackBig3.png';
import imageAsset from '../../../../assets/monster/LostWanderer.png';
import hitImageAsset from '../../../../assets/monster/LostWanderer-hit.png';

// Archetype: Revenant
// Concept: A cultivator already half-eaten by the Tai Kong's flame. He
// fights as a still-recognisable figure, hitting cleanly and predictably.
// Endure carries him through one killing blow, restoring 40% HP. After that
// the human shape collapses: the Wanderer dissolves into a desperate
// flame-storm with a different kit. Counterplay: bring two damage windows.
// One lethal burst is never enough.

const undyingFlame: Buff = {
  name: 'Undying Flame',
  icon: undyingIcon,
  canStack: false,
  stats: undefined,
  endurePercent: 0.4,
  stacks: 1,
};

const lostStrike: Technique = {
  name: 'Lost Strike',
  icon: lostStrikeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};

const dissolution: Technique = {
  name: 'Dissolution',
  icon: dissolutionIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.5, stat: 'power' } }],
};

const unboundFlame: Technique = {
  name: 'Unbound Flame',
  icon: unboundIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.9, stat: 'power' } },
    { kind: 'damage', amount: { value: 0.9, stat: 'power' } },
  ],
};

// Visuals: Lost Wanderer, a hooded cultivator-figure whose lower half has already dissolved into climbing orange flame, robes burnt away at the edges, hollow human silhouette with one trailing arm still solid, lost wanderer, consumed cultivator, flame-eaten wanderer
export const lostWanderer: EnemyEntity = {
  name: 'Lost Wanderer',
  image: imageAsset,
  hitImage: { image: hitImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong',
  stances: [
    {
      name: 'wandering',
      techniques: [
        lostStrike,
        lostStrike,
        lostStrike,
        lostStrike,
        lostStrike,
        lostStrike,
        lostStrike,
      ],
    },
    {
      name: 'dissolved',
      techniques: [
        unboundFlame,
        dissolution,
        unboundFlame,
        dissolution,
        unboundFlame,
        dissolution,
        dissolution,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'wandering' }],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(undyingFlame.name)} == 0`,
      stance: 'dissolved',
      repeatable: true,
    },
  ],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...undyingFlame }],
  },
  shardMult: 0,
  drops: [],
};
