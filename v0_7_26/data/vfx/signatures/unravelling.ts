import { signatureUnravelling } from '../sprites/signature-unravelling';
import { signatureProfile } from './profile';
import { fateVfx } from '../techniques/fate';
import { cutThreadVfx } from '../actions/cut-thread';

export const unravellingVfx = signatureProfile('unravelling', fateVfx, {
  ...cutThreadVfx,
  name: 'unravelling',
  charge: 0.3,
  travel: 0.4,
  hold: 0.28,
  duration: 1.16,
  count: 5,
  width: 5,
  size: 40,
  sequence: { kind: 'weave', colour: '#bba1ea' },

  impact: signatureUnravelling,
  punch: { launchPower: 3.7, recoil: 0.85 },
  impactSize: 74,
});
