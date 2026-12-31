import { qiBlock, qiPunch } from '../../../data/techniques/none/newGame';

interface MixedStanceHighlight {
  removeSlotIndex: number;
  addTechniques: string[];
}

/** Receives the editor's techniques after unavailable entries are cleared. */
export const getMixedStanceHighlight = (
  techniques: string[],
  slots: number,
): MixedStanceHighlight => {
  const slotted = techniques.slice(0, slots);
  const required = [qiPunch.name, qiBlock.name];
  const missing = required.filter((name) => !slotted.includes(name));
  if (missing.length === 0) {
    return { removeSlotIndex: -1, addTechniques: [] };
  }

  if (slotted.length < slots || slotted.includes('')) {
    return { removeSlotIndex: -1, addTechniques: missing };
  }

  // Keep one copy of each required technique while making room for the other.
  const removeSlotIndex = slotted.findIndex(
    (name, index) => !required.includes(name) || slotted.indexOf(name) !== index,
  );
  return { removeSlotIndex, addTechniques: [] };
};
