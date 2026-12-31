import { signatureLastBlood } from '../sprites/signature-last-blood';
import { signatureHeartblood } from '../sprites/signature-heartblood';
import type { TechniqueVfx } from '../../../types/vfx';
import { signatureProfile } from './profile';
import { bloodVfx } from '../techniques/blood';
import { redHarvestVfx } from '../actions/red-harvest';
import { bloodLance } from '../sprites/blood-lance';

export const heartbloodBlastVfx: TechniqueVfx = {
  ...signatureProfile(
    'heartblood-blast',
    bloodVfx,
    {
      ...redHarvestVfx,
      name: 'Heartblood release',
      delivery: 'arc-volley',
      purpose: 'damage',
      material: bloodLance,
      charge: 0.35,
      travel: 0.36,
      hold: 0,
      duration: 1.17,
      count: 1,
      size: 62,
      impactSize: 84,
      sequence: { kind: 'lance', colour: '#df5b7c' },

      impact: signatureHeartblood,
      punch: { launchPower: 4.2, recoil: 1.1 },
    },
    'signature',
  ),
  support: [],
};

export const lastBloodLanceVfx: TechniqueVfx = {
  ...signatureProfile('last-blood-lance', bloodVfx, {
    ...redHarvestVfx,
    name: 'Last blood release',
    delivery: 'arc-volley',
    purpose: 'damage',
    material: bloodLance,
    charge: 0.25,
    travel: 0.3,
    hold: 0,
    duration: 1.01,
    count: 1,
    size: 44,
    impactSize: 76,
    sequence: { kind: 'lance', colour: '#df5b7c' },

    impact: signatureLastBlood,
    punch: { launchPower: 4.5, recoil: 0.95 },
  }),
  support: [],
};
