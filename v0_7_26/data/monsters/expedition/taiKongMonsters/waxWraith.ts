import { Buff, EnemyEntity, Technique } from '../../../../types';

import wraithBondIcon from '../../../../assets/techniques/buffs/WanderingFlame.png';
import driftIcon from '../../../../assets/monster/techniques/attack3.png';
import passIcon from '../../../../assets/monster/techniques/attack8.png';
import imageAsset from '../../../../assets/monster/WaxWraith.png';
import offensiveImageAsset from '../../../../assets/monster/WaxWraith-offensive.png';

// Archetype: Parasite / Hidden Pressure
// Concept: The Wraith haunts the player from the moment combat begins. Wraith
// Bond is dropped on the player at spawn and never lifts: every round the
// player bleeds soulfire that returns to the Wraith as healing. The Wraith
// itself only drifts and pokes with flame, so the real timer is the bond.
// Counterplay: kill the Wraith fast. The bond cannot be removed, so out-pace
// its leech with raw damage and self-healing.

const wraithBond: Buff = {
  name: 'Wraith Bond',
  icon: wraithBondIcon,
  canStack: false,
  stats: { vulnerability: { value: 25, stat: undefined } },
  afterTechniqueEffects: [{ kind: 'damageSelf', amount: { value: 0.4, stat: 'power' } }],
  stacks: 1,
};

const soulfireTether: Buff = {
  name: 'Soulfire Tether',
  icon: wraithBondIcon,
  canStack: false,
  stats: undefined,
  onCombatStartEffects: [
    { kind: 'buffTarget', buff: wraithBond, amount: { value: 1, stat: undefined } },
  ],
  onRoundEffects: [{ kind: 'heal', amount: { value: 1, stat: 'power' } }],
  stacks: 1,
};

const driftingFlame: Technique = {
  name: 'Drifting Flame',
  icon: driftIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 0.9, stat: 'power' } }],
};

const passThrough: Technique = {
  name: 'Pass Through',
  icon: passIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.5, stat: 'power' } }],
};

// Visuals: Wax Wraith, a tall robed figure of translucent yellow wax, body trailing into vapour at the hem, no face under the hood except a single floating wick, wax wraith, candle ghost, lantern spectre
export const waxWraith: EnemyEntity = {
  name: 'Wax Wraith',
  image: imageAsset,
  offensiveImage: { image: offensiveImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong++',
  stances: [
    {
      name: 'haunt',
      techniques: [
        driftingFlame,
        driftingFlame,
        passThrough,
        driftingFlame,
        driftingFlame,
        passThrough,
        driftingFlame,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'haunt' }],
  rotationOverrides: [],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...soulfireTether }],
  },
  shardMult: 0,
  drops: [],
};
