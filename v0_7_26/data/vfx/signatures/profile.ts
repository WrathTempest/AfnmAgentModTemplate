import type { TechniqueVfx, VfxAction } from '../../../types/vfx';

/** Explicit recipes inherit their discipline's material and sound, without replacing its mappings. */
export function signatureProfile(
  name: string,
  family: TechniqueVfx,
  action: VfxAction,
  priority: 'featured' | 'signature' = 'featured',
): TechniqueVfx {
  return {
    name,
    priority,
    audio: family.audio,
    identity: family.identity,
    attack: [action],
    support: family.support,
  };
}
