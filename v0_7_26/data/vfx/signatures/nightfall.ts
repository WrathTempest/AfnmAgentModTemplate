import { signatureNightfall } from '../sprites/signature-nightfall';
import { signatureProfile } from './profile';
import { moonVfx } from '../techniques/moon';
import { blackHeavenCutVfx } from '../actions/black-heaven-cut';

export const nightfallVfx = signatureProfile('nightfall', moonVfx, {
  ...blackHeavenCutVfx,
  name: 'nightfall',
  charge: 0.28,
  travel: 0.38,
  hold: 0.52,
  duration: 1.12,
  count: 1,
  width: 17,
  size: 46,
  impactSize: 78,
  sequence: { kind: 'scythe', colour: '#bacbf0' },

  impact: signatureNightfall,
  punch: { launchPower: 4.4, recoil: 0.9 },
});
