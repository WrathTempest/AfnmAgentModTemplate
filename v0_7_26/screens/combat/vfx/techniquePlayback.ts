import { selectTechniqueVfx, type TechniqueVfxSelection } from './techniqueVfx';
import type { CombatVfxCue } from '../../../types/combatVfx';
import { choreographyDuration } from './projectileMotion';

export const COMBAT_VFX_TEMPO_MS = 600;

export function techniqueVfxLifetime(cue: CombatVfxCue, speedMult = 1): number {
  const speed = Math.max(0.16, speedMult);
  const tempo = (COMBAT_VFX_TEMPO_MS / 1000) * speed;
  return (
    Math.max(
      0,
      ...selectTechniqueVfx(cue).map((selection) =>
        choreographyDuration(selection.choreography, tempo),
      ),
    ) *
      1000 +
    100 * speed
  );
}

export function techniquePlayback(selection: TechniqueVfxSelection) {
  const choreography = selection.choreography;
  return {
    choreography,
    timing: {
      emission: choreography.charge,
      contact: selection.support ? 0 : choreography.charge + choreography.travel,
      followThrough: Math.max(
        0.1,
        choreography.duration - choreography.charge - choreography.travel,
      ),
    },
  };
}
