import type { TechniqueVfx, VfxAction, VfxBuffState, VfxSprite } from '../../../types/vfx';
import { waterAudio } from '../../audio/combat/water';
import { dropletsOfCalamitySprite } from '../sprites/droplets-of-calamity';
import { waterLance } from '../materials/water-lance';
import { calamityCloudSprite } from '../sprites/calamity-cloud';

export const calamityCloudState: VfxBuffState = {
  anchor: 'head',
  layers: [
    {
      sprite: calamityCloudSprite,
      layer: 'front',
      x: 0,
      y: 0,
      width: 112,
      height: 62,
      alpha: 1,
      loop: true,
      speed: 4.5,
    },
  ],
};

const calamityBullet: VfxSprite = {
  ...waterLance,
  name: 'calamity-water-bullet',
  trail: undefined,
  movement: {
    acceleration: 0,
    power: 1,
    spread: 0,
    flutter: 0,
    flutterSpeed: 0,
    size: 46,
    sizePerStrength: 12,
    countMultiplier: 1,
    fragmentCount: 0,
  },
};

const cloudburst: VfxAction = {
  name: 'Calamity cloudburst',
  delivery: 'arc-volley',
  origins: { resource: 'Droplets of Calamity', copies: 1 },
  material: calamityBullet,
  impact: dropletsOfCalamitySprite,
  charge: 0.22,
  travel: 0.22,
  hold: 1.55,
  duration: 2.05,
  punch: { launchPower: 2.4, recoil: 1.1, impactDuration: 1.55, impactLimit: 240 },
  width: 0,
  count: 1,
  size: 100,
  impactSize: 100,
};

export const calamityBurstVfx: TechniqueVfx = {
  name: 'calamity-cloudburst',
  priority: 'signature',
  audio: waterAudio,
  attack: [cloudburst],
  support: [],
};

export const calamityRainVfx: TechniqueVfx = {
  name: 'calamity-rain',
  audio: waterAudio,
  attack: [
    {
      ...cloudburst,
      name: 'Calamity rain impact',
      material: {
        ...calamityBullet,
        name: 'calamity-rain-drop',
        movement: {
          ...calamityBullet.movement,
          acceleration: 0,
          power: 1,
          spread: 0,
          flutter: 0,
          flutterSpeed: 0,
          size: 32,
          sizePerStrength: 4,
          countMultiplier: 1,
        },
      },
      charge: 0.06,
      travel: 0.18,
      count: 1,
      hold: 1,
      duration: 1.3,
      punch: { launchPower: 2.4, recoil: 0.35, impactDuration: 1, impactLimit: 100 },
      size: 42,
      impactSize: 42,
    },
  ],
  support: [],
};
