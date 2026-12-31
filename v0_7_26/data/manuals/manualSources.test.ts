import { describe, expect, it } from 'vitest';
import { sectManuals } from './manuals';
import { worldManuals } from './worldManuals';
import { manualTechniques } from '../techniques/manualTechniques';
import { techniqueItems } from '../items/technique/techniques';
import { techniqueMap } from '../techniques/techniques';
import { realms } from '../../types/realm';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';

const schoolManuals = [...sectManuals, ...worldManuals];

describe('manual technique acquisition', () => {
  it('features every exclusive technique in exactly one purchasable book', () => {
    expect(schoolManuals).toHaveLength(manualTechniques.length);
    for (const technique of manualTechniques) {
      const featured = schoolManuals.filter(
        (manual) => manual.highlightTechnique === technique.name,
      );
      expect(featured, technique.name).toHaveLength(1);
      expect(featured[0].realm, technique.name).toBe(technique.realm);
      expect(technique.disableCrystalDrop, technique.name).toBe(true);
      expect(
        techniqueItems.some((item) => item.technique === technique.name),
        technique.name,
      ).toBe(false);
    }
  });

  it('uses legal stance slots, technique counts and realm requirements', () => {
    for (const manual of schoolManuals) {
      if (manual.realm === 'any') throw new Error(`${manual.name} has no realm`);
      const manualRealm = manual.realm;
      for (const stance of manual.style.stances) {
        expect(stance.stance, manual.name).toHaveLength(getTechniqueSlots(manual.realm));
        const counts = new Map<string, number>();
        stance.stance.forEach((name, index) => {
          const technique = techniqueMap[name];
          expect(technique, `${manual.name}: ${name}`).toBeDefined();
          counts.set(name, (counts.get(name) ?? 0) + 1);
          if (technique.realm) {
            expect(realms.indexOf(technique.realm), `${manual.name}: ${name}`).toBeLessThanOrEqual(
              realms.indexOf(manualRealm),
            );
          }
          if (technique.maxInstances) {
            expect(counts.get(name), `${manual.name}: ${name}`).toBeLessThanOrEqual(
              technique.maxInstances,
            );
          }
          if (technique.stanceRestriction === 'opener')
            expect(index, `${manual.name}: ${name}`).toBe(0);
          if (technique.stanceRestriction === 'finisher')
            expect(index, `${manual.name}: ${name}`).toBe(stance.stance.length - 1);
        });
      }
    }
  });
});
