import type { RootState } from '../store';

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Recover save files where the closing quote was dropped after a replacement
 * character at a JSON field boundary. Other malformed JSON is left untouched.
 */
export const repairMalformedSave = (saveData: string): string | undefined => {
  if (!saveData.includes('\uFFFD?,')) {
    return undefined;
  }

  const repairedSaveData = saveData.replace(/\uFFFD\?(?=,)/g, '\uFFFD?"');

  try {
    const parsedSave: unknown = JSON.parse(repairedSaveData);
    if (
      !isRecord(parsedSave) ||
      !isRecord(parsedSave.gameData) ||
      !isRecord(parsedSave.player) ||
      !isRecord(parsedSave.newGame)
    ) {
      return undefined;
    }
    return repairedSaveData;
  } catch {
    return undefined;
  }
};

export interface ParsedSaveData {
  state: RootState;
  repairedData?: string;
}

export const parseSaveData = (saveData: string): ParsedSaveData => {
  try {
    return { state: JSON.parse(saveData) as RootState };
  } catch (parseError) {
    const repairedData = repairMalformedSave(saveData);
    if (!repairedData) {
      throw parseError;
    }
    return { state: JSON.parse(repairedData) as RootState, repairedData };
  }
};
