import { signatureProfile } from './profile';
import { fistVfx } from '../techniques/fist';
import { goldCut } from '../materials/gold-cut';
import { spatialRendSprite } from '../sprites/spatial-rend';

export const spatialRendVfx = signatureProfile(
  'spatial-rend',
  fistVfx,
  {
    name: 'Spatial Rend',
    delivery: 'sweep',
    material: goldCut,
    impact: spatialRendSprite,
    charge: 0.34,
    travel: 0.24,
    hold: 1.45,
    duration: 2.1,
    width: 0,
    count: 1,
    size: 48,
    impactSize: 96,
    punch: {
      launchPower: 3.6,
      recoil: 1.25,
      impactDuration: 1.45,
      impactLimit: 220,
    },
  },
  'signature',
);
