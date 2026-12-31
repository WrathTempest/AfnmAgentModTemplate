import { Buff, EnemyEntity, Technique } from '../../../../types';
import { flag } from '../../../../util/flag';

import redFlameIcon from '../../../../assets/techniques/buffs/BurningEssence.png';
import whiteFlameIcon from '../../../../assets/techniques/buffs/FieryInfusion.png';
import blueFlameIcon from '../../../../assets/techniques/buffs/flameInfusion.png';

import lightRedIcon from '../../../../assets/monster/techniques/attack1.png';
import lightWhiteIcon from '../../../../assets/monster/techniques/attack3.png';
import lightBlueIcon from '../../../../assets/monster/techniques/attack5.png';
import torchJabIcon from '../../../../assets/monster/techniques/attack8.png';
import beaconIcon from '../../../../assets/monster/techniques/attackBig4.png';
import imageAsset from '../../../../assets/monster/TorchBearerDeviant.png';
import hitImageAsset from '../../../../assets/monster/TorchBearerDeviant-hit.png';

// Archetype: Three-Headed Dragon
// Concept: Three torches: Red (power), White (protection), Blue (crit). Each
// baseline stance builds ONE colour. When all three reach 5 stacks the
// override fires Beacon Convergence, a single strike with three independently
// scaling damage instances, then resets every colour to zero. Player can
// race the convergence or barrier the predictable spike round.

const redFlame: Buff = {
  name: 'Red Flame',
  icon: redFlameIcon,
  canStack: true,
  stats: { power: { value: 0.04, stat: 'power', scaling: 'stacks' } },
  stacks: 1,
};

const whiteFlame: Buff = {
  name: 'White Flame',
  icon: whiteFlameIcon,
  canStack: true,
  stats: { protection: { value: 4, stat: undefined, scaling: 'stacks' } },
  stacks: 1,
};

const blueFlame: Buff = {
  name: 'Blue Flame',
  icon: blueFlameIcon,
  canStack: true,
  stats: { critchance: { value: 4, stat: undefined, scaling: 'stacks' } },
  stacks: 1,
};

const lightRed: Technique = {
  name: 'Light the Red Torch',
  icon: lightRedIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1, stat: 'power' } },
    { kind: 'buffSelf', buff: redFlame, amount: { value: 1, stat: undefined } },
  ],
};

const lightWhite: Technique = {
  name: 'Light the White Torch',
  icon: lightWhiteIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1, stat: 'power' } },
    { kind: 'buffSelf', buff: whiteFlame, amount: { value: 1, stat: undefined } },
  ],
};

const lightBlue: Technique = {
  name: 'Light the Blue Torch',
  icon: lightBlueIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 1, stat: 'power' } },
    { kind: 'buffSelf', buff: blueFlame, amount: { value: 1, stat: undefined } },
  ],
};

const torchJab: Technique = {
  name: 'Torch Jab',
  icon: torchJabIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2, stat: 'power' } }],
};

const beaconConvergence: Technique = {
  name: 'Beacon Convergence',
  icon: beaconIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.6, stat: 'power', scaling: redFlame.name } },
    { kind: 'damage', amount: { value: 0.6, stat: 'power', scaling: whiteFlame.name } },
    { kind: 'damage', amount: { value: 0.6, stat: 'power', scaling: blueFlame.name } },
    {
      kind: 'consumeSelf',
      buff: redFlame,
      amount: { value: 1, stat: undefined, scaling: redFlame.name },
    },
    {
      kind: 'consumeSelf',
      buff: whiteFlame,
      amount: { value: 1, stat: undefined, scaling: whiteFlame.name },
    },
    {
      kind: 'consumeSelf',
      buff: blueFlame,
      amount: { value: 1, stat: undefined, scaling: blueFlame.name },
    },
  ],
};

// Visuals: Torch Bearer Deviant, a gaunt humanoid in scorched ceremonial robes, three torches grafted into the shoulders and skull, one burning red one white one blue, a faceless wax mask, torch bearer, three-torch herald, lanternblind herald
export const torchBearerDeviant: EnemyEntity = {
  name: 'Torch Bearer Deviant',
  image: imageAsset,
  hitImage: { image: hitImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong++',
  stances: [
    {
      name: 'red',
      techniques: [lightRed, torchJab, torchJab, lightRed, torchJab, torchJab, torchJab],
    },
    {
      name: 'white',
      techniques: [lightWhite, torchJab, torchJab, lightWhite, torchJab, torchJab, torchJab],
    },
    {
      name: 'blue',
      techniques: [lightBlue, torchJab, torchJab, lightBlue, torchJab, torchJab, torchJab],
    },
    {
      name: 'convergence',
      techniques: [torchJab, torchJab, torchJab, torchJab, torchJab, torchJab, beaconConvergence],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'red' },
    { kind: 'single', stance: 'white' },
    { kind: 'single', stance: 'blue' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(redFlame.name)} >= 6 && ${flag(whiteFlame.name)} >= 6 && ${flag(blueFlame.name)} >= 6`,
      stance: 'convergence',
      repeatable: true,
    },
  ],
  shardMult: 0,
  drops: [],
};
