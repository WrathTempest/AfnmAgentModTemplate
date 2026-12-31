import { describe, expect, it } from 'vitest';
import { manuals } from './manuals';
import { techniqueMap } from '../techniques/techniques';

describe('manual cover highlights', () => {
  it('gives every authored manual a distinct technique and illustration from its stances', () => {
    const techniques = new Map<string, string>();
    const illustrations = new Map<string, string>();
    for (const manual of manuals) {
      const highlight = manual.highlightTechnique;
      expect.soft(highlight, manual.name).toBeTruthy();
      if (!highlight) throw new Error(`${manual.name} has no highlighted technique`);
      expect
        .soft(
          manual.style.stances.flatMap((stance) => stance.stance),
          manual.name,
        )
        .toContain(highlight);
      const technique = techniqueMap[highlight];
      expect.soft(technique, manual.name).toBeDefined();
      if (!technique) continue;
      expect.soft(techniques.get(highlight), `${manual.name} repeats ${highlight}`).toBeUndefined();
      expect
        .soft(illustrations.get(technique.icon), `${manual.name} repeats artwork`)
        .toBeUndefined();
      techniques.set(highlight, manual.name);
      illustrations.set(technique.icon, manual.name);
    }
  });
});
