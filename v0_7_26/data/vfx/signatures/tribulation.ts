import { signatureTribulation } from '../sprites/signature-tribulation';
import type { TechniqueVfx } from '../../../types/vfx';
import { thunderVfx } from '../techniques/thunder';
import { lightningPursuitVfx } from '../actions/lightning-pursuit';
import { tribulationAperture } from '../sprites/tribulation-aperture';

export const tribulationVfx: TechniqueVfx = {
  name: 'tribulation-bolt',
  priority: 'signature',
  audio: thunderVfx.audio,
  identity: thunderVfx.identity,
  support: [],
  attack: [
    {
      ...lightningPursuitVfx,
      name: 'Tribulation descent',
      delivery: 'lightning-bolt',
      charge: 0.36,
      travel: 0.12,
      duration: 0.94,
      width: 3.5,
      size: 54,
      sequence: {
        kind: 'tribulation',
        sprite: tribulationAperture,
        repeatHits: true,
      },

      impact: signatureTribulation,
      punch: { launchPower: 3.5, recoil: 0.9 },
      impactSize: 66,
    },
  ],
};
