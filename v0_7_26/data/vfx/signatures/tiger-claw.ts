import { signatureBloodClaw } from '../sprites/signature-blood-claw';
import { signatureTiger } from '../sprites/signature-tiger';
import { signatureProfile } from './profile';
import { fistVfx } from '../techniques/fist';
import { fusionBloodFistVfx } from '../techniques/fusion-blood-fist';
import { heavenlyShoulderVfx } from '../actions/heavenly-shoulder';
import { goldenClaw } from '../sprites/golden-claw';
import { bloodStream } from '../materials/blood-stream';

const claw = {
  ...heavenlyShoulderVfx,
  name: 'Tiger pressure claw',
  charge: 0.2,
  travel: 0.32,
  duration: 1.1,
  count: 1,
  size: 58,
  impactSize: 30,
};
export const tigerClawVfx = signatureProfile('tiger-claw', fistVfx, {
  ...claw,
  sequence: { kind: 'claw', sprite: goldenClaw, colour: '#edbf73' },

  impact: signatureTiger,
  punch: { launchPower: 4.2, recoil: 0.9 },
  charge: 0.22,
  travel: 0.29,
  duration: 0.98,
  impactSize: 82,
});
export const bloodClawVfx = signatureProfile('blood-infused-claw', fusionBloodFistVfx, {
  ...claw,
  sequence: { kind: 'claw', sprite: goldenClaw, secondary: bloodStream, colour: '#e15a76' },

  impact: signatureBloodClaw,
  punch: { launchPower: 4, recoil: 0.95 },
  charge: 0.24,
  travel: 0.3,
  duration: 1,
  impactSize: 82,
});
