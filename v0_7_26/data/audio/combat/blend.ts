import type { CombatSoundPalette } from '../../../types/combatAudio';

/** Fusion families share an authored pool, rather than playing full-strength schools over each other. */
export function blendCombatAudio(...palettes: readonly CombatSoundPalette[]): CombatSoundPalette {
  return {
    name: palettes.map((palette) => palette.name).join('+'),
    procAttackGain: palettes[0]?.procAttackGain,
    contact: palettes.find((palette) => palette.contact)?.contact,
    release: palettes.flatMap((palette) => palette.release),
    impact: palettes.flatMap((palette) => palette.impact),
    support: palettes[0]?.support ?? [],
    restore: palettes[0]?.restore,
    proc: palettes.flatMap((palette) => palette.proc ?? []),
  };
}
