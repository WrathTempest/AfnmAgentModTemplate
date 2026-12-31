import { lifeFragment } from '../../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../../types/entity';
import { Technique } from '../../../../types/technique';
import { Buff } from '../../../../types/buff';
import { flag } from '../../../../util/flag';

import image from '../../../../assets/monster/WarpwombMatron.png';
import hitImage from '../../../../assets/monster/WarpwombMatron-hit.png';

import spillIcon from '../../../../assets/monster/techniques/buff9.png';
import spasmIcon from '../../../../assets/monster/techniques/attack4.png';
import reabsorbIcon from '../../../../assets/monster/techniques/attackBig.png';

// LF-tier elite for the Maker shard delve. A bloated brood-matron the shard keeps
// pregnant, birthing malformed young that gnaw at the player each round. Summoner
// archetype: Brood Replicas climb on every Spill Litter and chip the player on every
// round end, while her own power rises with the brood. When the brood is large she
// reclaims the whole litter into one heavy blow and starts again. Counterplay is to
// burst her down before the per-round chip compounds, or to soak the Reabsorb spike.
// Reuses the wild-ratascar sprite at larger scale.
const broodReplicas: Buff = {
  name: 'Brood Replicas',
  icon: spillIcon,
  canStack: true,
  stats: {
    power: {
      value: 0.03,
      stat: 'power',
      scaling: 'stacks',
      max: { value: 0.6, stat: 'power' },
    },
  },
  onRoundEffects: [
    {
      kind: 'damage',
      amount: { value: 0.12, stat: 'power', scaling: 'stacks' },
    },
  ],
  stacks: 1,
};

const spillLitter: Technique = {
  name: 'Spill Litter',
  icon: spillIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.6, stat: 'power' } },
    { kind: 'buffSelf', buff: broodReplicas, amount: { value: 1, stat: undefined } },
  ],
};

const birthSpasm: Technique = {
  name: 'Birth Spasm',
  icon: spasmIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1.3, stat: 'power' } }],
};

const reabsorb: Technique = {
  name: 'Reabsorb the Litter',
  icon: reabsorbIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.5, stat: 'power', scaling: broodReplicas.name } },
    {
      kind: 'consumeSelf',
      buff: broodReplicas,
      amount: { value: 1, stat: undefined, scaling: broodReplicas.name },
    },
  ],
};

// Visuals: Warpwomb Matron, a hulking swollen ratascar matriarch, distended grey belly straining and twitching, matted dark fur, small malformed young clinging to her flanks, brood mother rat, swollen ratascar, warpwomb vermin
export const warpwombMatron: EnemyEntity = {
  name: 'Warpwomb Matron',
  image,
  hitImage: { image: hitImage },
  imageScale: 1.6,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'brood',
      techniques: [
        spillLitter,
        birthSpasm,
        spillLitter,
        birthSpasm,
        spillLitter,
        birthSpasm,
        spillLitter,
        birthSpasm,
      ],
    },
    {
      name: 'reclaim',
      techniques: [
        birthSpasm,
        spillLitter,
        birthSpasm,
        spillLitter,
        birthSpasm,
        spillLitter,
        birthSpasm,
        reabsorb,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'brood' },
    { kind: 'single', stance: 'brood' },
    { kind: 'single', stance: 'reclaim' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(broodReplicas.name)} >= 12`,
      stance: 'reclaim',
      repeatable: true,
    },
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
