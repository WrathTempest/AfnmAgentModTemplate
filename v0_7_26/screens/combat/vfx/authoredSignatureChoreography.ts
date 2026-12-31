import type { VfxCast } from '../../../types/vfx';
import type { ActionDrawContext } from './actionDrawContext';
import type { ActionChoreography } from './choreographyMotion';
import { SignatureScene } from './signatureScene';
import { drawEngulf } from './engulf';
import { drawKineticStrike } from './kineticStrike';
import {
  drawClawStrike,
  drawCompressionStrike,
  drawRealityRift,
  drawStarStrike,
} from './signatureMelee';
import {
  drawBloodLance,
  drawEclipseConvergence,
  drawImplosion,
  drawMeteorDescent,
  drawNightfall,
  drawRefraction,
  drawSupercell,
  drawTornadoKick,
  drawUnravelling,
} from './signatureMagic';

/** Each signature has its own physical sequence. Tribulation retains its approved renderer. */
export function drawAuthoredSignature(
  ctx: ActionDrawContext,
  c: ActionChoreography,
  cast: VfxCast,
  age: number,
  sparse: boolean,
): boolean {
  if (!c.punch || !c.sequence || c.sequence.kind === 'tribulation') return false;
  const scene = new SignatureScene(c, cast, age);
  switch (c.sequence.kind) {
    case 'engulf':
      drawEngulf(ctx, scene);
      return true;
    case 'claw':
      drawClawStrike(ctx, scene);
      return true;
    case 'rift':
      drawRealityRift(ctx, scene);
      return true;
    case 'compression':
      drawCompressionStrike(ctx, scene);
      return true;
    case 'star':
      drawStarStrike(ctx, scene);
      return true;
    case 'lance':
      drawBloodLance(ctx, scene);
      return true;
    case 'eclipse':
      drawEclipseConvergence(ctx, scene);
      return true;
    case 'tornado':
      drawTornadoKick(ctx, scene);
      return true;
    case 'cyclone':
      drawSupercell(ctx, scene, sparse);
      return true;
    case 'weave':
      drawUnravelling(ctx, scene);
      return true;
    case 'lens':
      drawRefraction(ctx, scene);
      return true;
    case 'implosion':
      drawImplosion(ctx, scene);
      return true;
    case 'meteor':
      drawMeteorDescent(ctx, scene);
      return true;
    case 'kinetic-strike':
      drawKineticStrike(ctx, scene);
      return true;
    case 'scythe':
      drawNightfall(ctx, scene);
      return true;
    default:
      return false;
  }
}
