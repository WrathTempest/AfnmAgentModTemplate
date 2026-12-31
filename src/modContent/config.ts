export type TemplateConfig = {
  enabled: boolean;
  combatSpriteScale: number;
  colorTemperatureKelvin: number;
};

export const DEFAULT_COMBAT_SPRITE_SCALE = 1.25;
export const MIN_COMBAT_SPRITE_SCALE = 1;
export const MAX_COMBAT_SPRITE_SCALE = 4;
export const DEFAULT_COLOR_TEMPERATURE_KELVIN = 8800;
export const MIN_COLOR_TEMPERATURE_KELVIN = 1000;
export const MAX_COLOR_TEMPERATURE_KELVIN = 40000;

export function getEnabledFlagKey(modName: string): string {
  return `${modName}.enabled`;
}

export function getCombatSpriteScaleFlagKey(modName: string): string {
  return `${modName}.combatSpriteScale`;
}

export function getColorTemperatureFlagKey(modName: string): string {
  return `${modName}.colorTemperatureKelvin`;
}

export function normalizeCombatSpriteScale(scale: number): number {
  if (!Number.isFinite(scale)) return DEFAULT_COMBAT_SPRITE_SCALE;
  const clamped = Math.min(
    MAX_COMBAT_SPRITE_SCALE,
    Math.max(MIN_COMBAT_SPRITE_SCALE, scale),
  );
  return Math.round(clamped * 20) / 20;
}

export function normalizeColorTemperatureKelvin(kelvin: number): number {
  if (!Number.isFinite(kelvin)) return DEFAULT_COLOR_TEMPERATURE_KELVIN;
  const clamped = Math.min(
    MAX_COLOR_TEMPERATURE_KELVIN,
    Math.max(MIN_COLOR_TEMPERATURE_KELVIN, kelvin),
  );
  return Math.round(clamped / 100) * 100;
}

export function kelvinToRgb(kelvin: number): [number, number, number] {
  const temperature = normalizeColorTemperatureKelvin(kelvin) / 100;
  let red: number;
  let green: number;
  let blue: number;

  if (temperature <= 66) {
    red = 1;
    green = Math.max(
      0,
      Math.min(1, 0.3900815787690196 * Math.log(temperature) - 0.6318414437886275),
    );
  } else {
    const t = Math.max(temperature - 60, 0);
    red = Math.max(0, Math.min(1, 1.292936186062745 * t ** -0.1332047592));
    green = Math.max(0, Math.min(1, 1.129890860895294 * t ** -0.0755148492));
  }

  if (temperature >= 66) {
    blue = 1;
  } else if (temperature < 19) {
    blue = 0;
  } else {
    blue = Math.max(
      0,
      Math.min(1, 0.5432067891101961 * Math.log(temperature - 10) - 1.19625408914),
    );
  }

  return [red, green, blue];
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
    colorTemperatureKelvin: normalizeColorTemperatureKelvin(
      flags[getColorTemperatureFlagKey(modName)] ?? DEFAULT_COLOR_TEMPERATURE_KELVIN,
    ),
  };
}

export function normalizeEnabledFlag(enabled: boolean): number {
  return enabled ? 1 : 0;
}
