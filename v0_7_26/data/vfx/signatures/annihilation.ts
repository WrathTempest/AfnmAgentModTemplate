import { annihilationEclipse, annihilationRoots } from '../sprites/signature-annihilation';
import { signatureProfile } from './profile';
import { fusionBloodBlossomCelestialVfx } from '../techniques/fusion-blood-blossom-celestial';

export const annihilationVfx = signatureProfile(
  'annihilation-of-all-things',
  fusionBloodBlossomCelestialVfx,
  {
    name: 'Annihilation of All Things',
    delivery: 'converge',
    charge: 0.19,
    travel: 1.4,
    hold: 0.61,
    duration: 2.2,
    count: 1,
    width: 0,
    punch: { launchPower: 1, recoil: 1.75 },
    size: 180,
    material: annihilationEclipse,
    impact: annihilationEclipse,
    sequence: { kind: 'annihilation', secondary: annihilationRoots },
  },
  'signature',
);
