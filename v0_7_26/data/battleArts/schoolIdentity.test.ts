import { getBattleArtResource } from '../../battle/targetting';
import { solarCrown } from './celestial/solarCrown/solarCrown';
import { describe, expect, it } from 'vitest';
import type { BattleArt } from '../../types/battleArt';
import type { BattleUnit } from '../../types/battle';
import { battleArts } from './battleArts';
import { sunIdentity } from '../vfx/identities/sun';
import { moonIdentity } from '../vfx/identities/moon';
import { battleSchoolIdentity } from '../../battle/schoolIdentity';
function unit(martial: BattleArt): Pick<BattleUnit, 'definition' | 'ownerId'> {
  return {
    definition: {
      name: 'cultivator',
      image: {},
      realm: 'worldShaping',
      primarySchool: 'fist',
      arts: { martial },
    },
  };
}
const martials = battleArts.filter(
  (art) => art.type === 'martial' && art.school !== 'none' && getBattleArtResource(art),
);
describe('battle school paths', () => {
  it("draws Cloud mantles separately and keeps the other schools' path effects distinct", () => {
    const schools = new Set(martials.map((martial) => martial.school));
    expect(schools.size).toBe(9);
    for (const school of schools) {
      const paths = martials.filter((martial) => martial.school === school);
      expect(paths, school).toHaveLength(
        ['enlightenment', 'illusion', 'fate'].includes(school) ? 3 : 2,
      );
      const identities = paths.map((martial) => battleSchoolIdentity(unit(martial)));
      if (school === 'cloud') {
        expect(identities).toEqual([undefined, undefined]);
        continue;
      }
      expect(identities.every(Boolean), school).toBe(true);
      expect(new Set(identities).size, school).toBe(paths.length);
      // Switching only the Martial changes the effect even when both paths have the same role.
      const equipped = unit(paths[0]);
      equipped.definition.arts.martial = paths[1];
      expect(battleSchoolIdentity(equipped)).toBe(identities[1]);
    }
  });
  it('uses the new Sun and Moon identities for their respective Celestial martials', () => {
    for (const martial of martials.filter((art) => art.school === 'celestial')) {
      const authored =
        getBattleArtResource(martial) === solarCrown.name ? sunIdentity : moonIdentity;
      expect(battleSchoolIdentity(unit(martial))).toEqual({ ...authored, outline: undefined });
    }
  });
  it('retains golden Fist outlines and red Blood outlines and body overlays on both paths', () => {
    for (const martial of martials.filter((art) => ['fist', 'blood'].includes(art.school))) {
      const identity = battleSchoolIdentity(unit(martial));
      expect(identity?.outline?.colour).toBe(martial.school === 'fist' ? '#ffd479' : '#ff3851');
      if (martial.school === 'blood') expect(identity?.body?.blend).toBe('screen');
    }
  });
  it('leaves creations and neutral monsters without cultivator ornaments', () => {
    const cultivator = unit(martials[0]);
    expect(battleSchoolIdentity({ ...cultivator, ownerId: 0 })).toBeUndefined();
    expect(battleSchoolIdentity(unit({ ...martials[0], school: 'none' }))).toBeUndefined();
  });
  it('uses the authored identity for an unfamiliar martial path', () => {
    const martial = { ...martials[0], resource: 'custom-path' };
    expect(battleSchoolIdentity(unit(martial))).toBe(martial.vfx?.[0].identity);
  });
});
