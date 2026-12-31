import { GameLocation } from '../../../../types';
import imageAsset from '../../../../assets/locations/bg/resonancePillar1.png';
import iconAsset from '../../../../assets/locations/icon/resonancePillar1.png';

export const resonancePillar1: GameLocation = {
  name: 'resonancePillar1',
  battleArena: 'jadeLeafFloor',
  displayName: 'Resonance Pillar',
  description:
    'A strange pillar of ancient pale stone, standing in a clearing between the trees. Covered in faintly glowing inscribed runes, it vibrates and hums with sound that cuts through the underbrush and digs into the mind of anyone who approaches it. The sound has a similarly painful effect on the beasts of the forest, and as a result they give the pillar a wide berth.',
  image: imageAsset,
  icon: iconAsset,
  screenEffect: 'jadeForest',
  music: 'JadeForest',
  ambience: 'PillarHum',
  position: { x: 10605, y: -3082 },
  size: 'small',
  unlocks: [],
};

export const resonancePillar2: GameLocation = {
  ...resonancePillar1,
  name: 'resonancePillar2',
  battleArena: 'jadeRuinFloor',
  position: { x: 11114, y: -3835 },
  unlocks: [...resonancePillar1.unlocks],
};

export const resonancePillar3: GameLocation = {
  ...resonancePillar1,
  name: 'resonancePillar3',
  battleArena: 'jadeRuinFloor',
  position: { x: 11824, y: -3296 },
  unlocks: [...resonancePillar1.unlocks],
};

export const resonancePillar4: GameLocation = {
  ...resonancePillar1,
  name: 'resonancePillar4',
  battleArena: 'jadeResonance',
  position: { x: 11525, y: -2636 },
  unlocks: [...resonancePillar1.unlocks],
};

export const resonancePillar5: GameLocation = {
  ...resonancePillar1,
  name: 'resonancePillar5',
  battleArena: 'jadeResonance',
  position: { x: 10722, y: -2629 },
  unlocks: [...resonancePillar1.unlocks],
};

export const resonancePillars = [
  resonancePillar1,
  resonancePillar2,
  resonancePillar3,
  resonancePillar4,
  resonancePillar5,
];

let prev = resonancePillars[resonancePillars.length - 1];

for (const pillar of resonancePillars) {
  pillar.unlocks.push({
    condition: '1',
    location: prev,
    distance: 3,
  });
  prev = pillar;
}
