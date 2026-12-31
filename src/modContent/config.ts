export type TemplateConfig = {
  enabled: boolean;
  combatSpriteScale: number;
};

export const DEFAULT_COMBAT_SPRITE_SCALE = 1.25;
export const MIN_COMBAT_SPRITE_SCALE = 1;
export const MAX_COMBAT_SPRITE_SCALE = 4;

export function getEnabledFlagKey(modName: string): string {
  return `${modName}.enabled`;
}

export function getCombatSpriteScaleFlagKey(modName: string): string {
  return `${modName}.combatSpriteScale`;
}

export function normalizeCombatSpriteScale(scale: number): number {
  if (!Number.isFinite(scale)) return DEFAULT_COMBAT_SPRITE_SCALE;
  const clamped = Math.min(
    MAX_COMBAT_SPRITE_SCALE,
    Math.max(MIN_COMBAT_SPRITE_SCALE, scale),
  );
  return Math.round(clamped * 20) / 20;
}

export function readTemplateConfig(
  flags: Readonly<Record<string, number>>,
  modName: string,
): TemplateConfig {
  return {
    enabled: (flags[getEnabledFlagKey(modName)] ?? 1) !== 0,
    combatSpriteScale: normalizeCombatSpriteScale(
      flags[getCombatSpriteScaleFlagKey(modName)] ?? DEFAULT_COMBAT_SPRITE_SCALE,
    ),
  };
}

export function normalizeEnabledFlag(enabled: boolean): number {
  return enabled ? 1 : 0;
}
