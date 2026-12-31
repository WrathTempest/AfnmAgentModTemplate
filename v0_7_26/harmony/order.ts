import type { HarmonyTypeConfig, RecipeHarmonyType } from '../types/crafting';

type HarmonyConfigs = Record<RecipeHarmonyType, HarmonyTypeConfig>;
export let registeredHarmonyConfigs: HarmonyConfigs | undefined;

export const registerHarmonyConfigs = (configs: HarmonyConfigs): void => {
  registeredHarmonyConfigs = configs;
};

/** Every registered harmony in picker order, including harmonies added by mods. */
export const getRegisteredHarmonyOrder = (): RecipeHarmonyType[] => {
  if (!registeredHarmonyConfigs) {
    throw new Error('Harmony types must be registered before requesting their order.');
  }

  const harmonyTypes = Object.keys(registeredHarmonyConfigs) as RecipeHarmonyType[];
  const rest = harmonyTypes.filter((harmony) => harmony !== 'formless').sort();
  return harmonyTypes.includes('formless') ? ['formless', ...rest] : rest;
};
