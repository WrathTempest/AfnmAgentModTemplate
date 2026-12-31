import { RecipeHarmonyType, HarmonyTypeConfig } from '../types/crafting';
import { forgeHarmony } from './forge';
import { alchemicalHarmony } from './alchemical';
import { inscriptionHarmony } from './inscription';
import { resonanceHarmony } from './resonance';
import { formlessHarmony } from './formless';
import { enhancingEchoHarmony } from './enhancingEcho';
import { eccentricDecreeHarmony } from './eccentricDecree';
import { captivatingCadenceHarmony } from './captivatingCadence';
import { returningCycleHarmony } from './returningCycle';
import { getRegisteredHarmonyOrder, registerHarmonyConfigs } from './order';

export const harmonyConfigs: Record<RecipeHarmonyType, HarmonyTypeConfig> = {
  forge: forgeHarmony,
  alchemical: alchemicalHarmony,
  inscription: inscriptionHarmony,
  resonance: resonanceHarmony,
  formless: formlessHarmony,
  enhancingEcho: enhancingEchoHarmony,
  eccentricDecree: eccentricDecreeHarmony,
  captivatingCadence: captivatingCadenceHarmony,
  returningCycle: returningCycleHarmony,
};

registerHarmonyConfigs(harmonyConfigs);

export const getHarmonyOrder = (): RecipeHarmonyType[] => getRegisteredHarmonyOrder();

export const getUnlockedHarmonies = (flags: Record<string, number>): RecipeHarmonyType[] => {
  const unlocked = getHarmonyOrder().filter((h) => (flags[harmonyConfigs[h].unlockFlag] ?? 0) >= 1);
  if (unlocked.length === 0) {
    return ['formless'];
  }
  return unlocked;
};
