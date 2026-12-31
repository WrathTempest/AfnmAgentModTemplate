import { signatureCataclysm } from '../sprites/signature-cataclysm';
import type { TechniqueVfx } from '../../../types/vfx';
import { fateVfx } from '../techniques/fate';
import { cutThreadVfx } from '../actions/cut-thread';

export const cataclysmVfx: TechniqueVfx = {
  name: 'cataclysm-fulfilment',
  priority: 'featured',
  audio: fateVfx.audio,
  identity: fateVfx.identity,
  attack: [cutThreadVfx],
  support: [
    {
      ...cutThreadVfx,
      name: 'Cataclysm fold',
      delivery: 'support',
      charge: 0.1,
      travel: 0,
      hold: 0.25,
      duration: 0.56,
      size: 40,
      sequence: { kind: 'implosion', colour: '#b797e0' },

      impact: signatureCataclysm,
      punch: { launchPower: 3.5, recoil: 0.8 },
      impactSize: 58,
    },
  ],
};
