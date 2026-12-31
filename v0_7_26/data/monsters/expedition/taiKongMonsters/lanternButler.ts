import { EnemyEntity, Technique } from '../../../../types';

import imageAsset from '../../../../assets/monster/LanternButler.png';
import hitImageAsset from '../../../../assets/monster/LanternButler-hit.png';

import politeIcon from '../../../../assets/monster/techniques/attack3.png';
import insistentIcon from '../../../../assets/monster/techniques/attack8.png';
import dispenseIcon from '../../../../assets/monster/techniques/attackBig3.png';
import partingIcon from '../../../../assets/monster/techniques/attackBig4.png';

// Archetype: Opportunist
// Concept: The Butler maintains composure until the guest's condition no
// longer permits it. While the player is healthy he serves politely, dealing
// light steady damage. As the player drops below 60% HP he Insists. Below
// 30% he Dispenses with formalities and hits harder. Below 10% he Parts
// Company. No stacks anywhere: the player's own HP is the dial. Counterplay:
// stay topped up. Letting your HP slip mid-fight is the trap.

const politeStrike: Technique = {
  name: 'Polite Strike',
  icon: politeIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};

const insistentStrike: Technique = {
  name: 'Insistent Strike',
  icon: insistentIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2, stat: 'power' } }],
};

const dispense: Technique = {
  name: 'Dispense With Formality',
  icon: dispenseIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 3, stat: 'power' } }],
};

const partingGesture: Technique = {
  name: 'Parting Gesture',
  icon: partingIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 4, stat: 'power' } }],
};

// Visuals: Lantern Butler, a thin elderly humanoid in immaculate dark robes, lantern fixed where the head would be casting a warm pool of light, white-gloved hands holding a tray of unlit candles, posture stiff and bowing, lantern butler, candle butler, lantern-headed servant
export const lanternButler: EnemyEntity = {
  name: 'Lantern Butler',
  image: imageAsset,
  hitImage: { image: hitImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong+++',
  stances: [
    {
      name: 'polite',
      techniques: [
        politeStrike,
        politeStrike,
        politeStrike,
        politeStrike,
        politeStrike,
        politeStrike,
        politeStrike,
      ],
    },
    {
      name: 'insistent',
      techniques: [
        politeStrike,
        politeStrike,
        politeStrike,
        politeStrike,
        insistentStrike,
        insistentStrike,
        insistentStrike,
      ],
    },
    {
      name: 'dispense',
      techniques: [
        politeStrike,
        politeStrike,
        politeStrike,
        politeStrike,
        dispense,
        dispense,
        dispense,
      ],
    },
    {
      name: 'parting',
      techniques: [
        politeStrike,
        politeStrike,
        politeStrike,
        politeStrike,
        partingGesture,
        partingGesture,
        partingGesture,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'polite' },
    { kind: 'single', stance: 'insistent' },
    { kind: 'single', stance: 'dispense' },
    { kind: 'single', stance: 'parting' },
  ],
  rotationOverrides: [],
  shardMult: 0,
  drops: [],
};
