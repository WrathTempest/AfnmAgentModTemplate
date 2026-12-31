import { describe, expect, it } from 'vitest';
import { qiBlock, qiPunch, qiRecovery } from '../../../data/techniques/none/newGame';
import { getMixedStanceHighlight } from './getMixedStanceHighlight';

describe('mastery tutorial mixed stance guidance', () => {
  it.each([qiPunch.name, qiBlock.name])(
    'guides removal of a duplicate %s before adding the missing technique',
    (name) => {
      const techniques = [name, name];
      const full = getMixedStanceHighlight(techniques, 2);
      expect(full.removeSlotIndex).toBe(1);
      expect(full.addTechniques).toEqual([]);

      techniques[full.removeSlotIndex] = '';
      const cleared = getMixedStanceHighlight(techniques, 2);
      const missing = name === qiPunch.name ? qiBlock.name : qiPunch.name;
      expect(cleared).toEqual({ removeSlotIndex: -1, addTechniques: [missing] });

      techniques[full.removeSlotIndex] = missing;
      expect(getMixedStanceHighlight(techniques, 2)).toEqual({
        removeSlotIndex: -1,
        addTechniques: [],
      });
    },
  );

  it('preserves the required technique when a full stance has an unrelated technique', () => {
    expect(getMixedStanceHighlight([qiPunch.name, qiRecovery.name], 2)).toEqual({
      removeSlotIndex: 1,
      addTechniques: [],
    });
  });

  it('only highlights one slot when neither required technique is present in a full stance', () => {
    expect(getMixedStanceHighlight([qiRecovery.name, qiRecovery.name], 2)).toEqual({
      removeSlotIndex: 0,
      addTechniques: [],
    });
  });

  it.each([[qiPunch.name], [qiPunch.name, ''], ['', qiPunch.name]])(
    'allows addition when the stance has an implicit or explicit empty slot: %j',
    (...techniques) => {
      expect(getMixedStanceHighlight(techniques, 2)).toEqual({
        removeSlotIndex: -1,
        addTechniques: [qiBlock.name],
      });
    },
  );

  it('ignores stored entries beyond the available slots', () => {
    expect(getMixedStanceHighlight([qiPunch.name, qiPunch.name, qiBlock.name, ''], 2)).toEqual({
      removeSlotIndex: 1,
      addTechniques: [],
    });
  });
});
