import { signatureProfile } from './profile';
import { celestialVfx } from '../techniques/celestial';
import { celestialRodSprite } from '../sprites/celestial-rod';
import { signatureHarmonic } from '../sprites/signature-harmonic';
import { heavenPiercingRodSprite } from '../sprites/heaven-piercing-rod';
import { heavenPiercingImpact } from '../sprites/heaven-piercing-impact';

export const celestialRodVfx = signatureProfile(
  'celestial-rod',
  celestialVfx,
  {
    name: 'Celestial kinetic strike',
    delivery: 'arc-volley',
    lighting: { colour: '#ffe6ad', intensity: 1.2 },
    material: celestialRodSprite,
    impact: signatureHarmonic,
    charge: 0.08,
    travel: 0.24,
    hold: 0.65,
    duration: 1.05,
    width: 12,
    count: 1,
    size: 130,
    impactSize: 210,
    sequence: { kind: 'kinetic-strike', sprite: celestialRodSprite, colour: '#ffe0a0' },
    origins: { resource: 'Celestial Rod', launch: true },
    punch: { launchPower: 3.5, recoil: 1.4, impactDuration: 0.55, impactLimit: 210 },
  },
  'signature',
);

export const heavenPiercingRodVfx = signatureProfile(
  'heaven-piercing-rod',
  celestialVfx,
  {
    ...celestialRodVfx.attack[0],
    name: 'Heaven-piercing kinetic strike',
    material: heavenPiercingRodSprite,
    impactPattern: 'piercing',
    impact: heavenPiercingImpact,
    lighting: { colour: '#e7eff4', intensity: 1.6 },
    impactSize: 160,
    sequence: { kind: 'kinetic-strike', sprite: heavenPiercingRodSprite, colour: '#f4e6bb' },
    punch: { launchPower: 3.5, recoil: 1.8, impactDuration: 0.55, impactLimit: 160 },
  },
  'signature',
);
