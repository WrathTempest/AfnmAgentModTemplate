import { signatureTornado } from '../sprites/signature-tornado';
import { signatureProfile } from './profile';
import { fistVfx } from '../techniques/fist';
import { heavenlyShoulderVfx } from '../actions/heavenly-shoulder';

export const tornadoKickVfx = signatureProfile('tornado-kick', fistVfx, {
  ...heavenlyShoulderVfx,
  name: 'tornado-kick',
  charge: 0.23,
  travel: 0.44,
  duration: 1.15,
  count: 3,
  size: 44,
  impactSize: 78,
  sequence: { kind: 'tornado', colour: '#f2ce7d' },

  impact: signatureTornado,
  punch: { launchPower: 2.7, recoil: 0.8 },
});
