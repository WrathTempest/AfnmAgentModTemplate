import { afterEach, describe, it, expect, vi } from 'vitest';
import Prando from 'prando';
import type { SectDisciple } from '../../types/sect';
import {
  getGuidanceReferences,
  createGuidanceRequest,
  prepareGuidanceReference,
  clearGuidanceLoadout,
} from './guidanceReference';
import * as guidanceData from './guidanceData';
import { beastPuppetTypes } from '../trainingGround/beastPuppetData';
import { itemMap } from '../../data/items/items';
import { techniqueMap } from '../../data/techniques/techniques';
import { getTechniqueTypes } from '../../util/techniqueTypes';
import { advanceRoundBurst, beginRound, initCombat } from '../../combat/combatActions';
import { dropRenderOutput } from '../../combat/dropRenderOutput';
import { setExpressionRandomSource } from '../../util/evalExpNoFloor';
const disciple: SectDisciple = {
  memberType: 'generated',
  id: 'guidance-test',
  forename: 'Test',
  surname: 'Disciple',
  sex: 'female',
  visualId: 'femaleI',
  rank: 'outerDisciple',
  realm: 'meridianOpening',
  realmProgress: 'Late',
  ageMonths: 240,
  aptitude: 0.5,
  coreCompressions: 0,
  monthsAtProgress: 0,
  monthsRequiredForProgress: 12,
  school: 'fist',
  inductedAt: { year: 1, month: 1, day: 1 },
  rankedAt: { year: 1, month: 1, day: 1 },
};

const flags = Object.fromEntries(beastPuppetTypes.map((puppet) => [`kill${puppet.name}`, 1]));
afterEach(() => vi.restoreAllMocks());

describe('reference guidance', () => {
  it('uses matching pure references and allows mixed references involving the pupil’s school for open trials', () => {
    const gatheredSchools = (mixed: boolean) =>
      getGuidanceReferences(disciple, mixed)
        .filter((reference) => reference.source === 'gathered')
        .map(
          (reference) =>
            new Set(
              reference.style.stances
                .flatMap((stance) => stance.techniques.filter(Boolean))
                .flatMap((name) => getTechniqueTypes(techniqueMap[name]))
                .filter((school) => school !== 'none'),
            ),
        );
    const pure = gatheredSchools(false);
    expect(pure.length).toBeGreaterThan(0);
    for (const schools of pure) expect([...schools]).toEqual([disciple.school]);
    const open = gatheredSchools(true);
    expect(open.some((schools) => schools.size > 1)).toBe(true);
    for (const schools of open) expect(schools.has(disciple.school)).toBe(true);
  });

  it('draws from gathered and authored builds', () => {
    const references = getGuidanceReferences({ ...disciple, school: 'weapon' });
    expect(references.some((reference) => reference.source === 'gathered')).toBe(true);
    expect(references.some((reference) => reference.source === 'authored')).toBe(true);
  });

  it('tries another matchup when calibration is inconclusive', () => {
    const pupil = { ...disciple, school: 'weapon' as const };
    const sampled = guidanceData.prepareDiscipleGuidance(pupil);
    const reference = getGuidanceReferences(pupil).find((candidate) =>
      prepareGuidanceReference(pupil, sampled, candidate, false, flags),
    );
    if (!reference) throw new Error('Missing usable reference');
    const target = {
      discipleId: pupil.id,
      puppetId: beastPuppetTypes[0].id,
      targetTier: 1,
      weakeningFactor: 0.75,
      completed: false,
    };
    vi.spyOn(guidanceData, 'createGuidanceTarget')
      .mockReturnValueOnce(undefined)
      .mockReturnValueOnce(target);
    const request = createGuidanceRequest(pupil, flags, 'compare-puppets', [reference, reference]);
    expect(request?.target).toBe(target);
  });

  it('offers a small gear selection with the exact reference upgrades, then clears the loadout', () => {
    const pupil = { ...disciple, school: 'weapon' as const };
    const sampled = guidanceData.prepareDiscipleGuidance(pupil);
    const reference = getGuidanceReferences(pupil).find(
      (candidate) =>
        candidate.source === 'gathered' &&
        candidate.equipment.clothing &&
        prepareGuidanceReference(pupil, sampled, candidate, false, flags),
    );
    if (!reference?.equipment.clothing) throw new Error('Missing usable gathered fixture');
    const name = reference.style.stances.flatMap((stance) => stance.techniques).find(Boolean);
    if (!name) throw new Error('Missing technique');
    reference.knownTechniques = reference.knownTechniques.map((known) =>
      known.name === name ? { ...known, enhancement: 2 } : known,
    );
    reference.equipment.clothing = { ...reference.equipment.clothing, hiddenPotential: 7 };
    const original = structuredClone(reference);
    const prepared = prepareGuidanceReference(pupil, sampled, reference, false, flags);
    if (!prepared) throw new Error('Reference should be legal');
    expect(prepared.knownTechniques.map((known) => known.name)).toEqual(
      expect.arrayContaining(sampled.knownTechniques.map((known) => known.name)),
    );
    expect(prepared.knownTechniques.find((known) => known.name === name)).toEqual(
      reference.knownTechniques.find((known) => known.name === name),
    );
    const offered = (kind: string) =>
      prepared.equipmentPool?.filter((item) => itemMap[item.name].kind === kind) ?? [];
    expect(offered('clothing').length).toBeGreaterThanOrEqual(2);
    expect(offered('clothing').length).toBeLessThanOrEqual(3);
    expect(offered('talisman').length).toBeGreaterThanOrEqual(2);
    expect(offered('talisman').length).toBeLessThanOrEqual(
      Math.max(3, reference.equipment.talismans.length + 1),
    );
    expect(offered('talisman').some((item) => !item.name.includes('Runic Burst'))).toBe(true);
    expect(prepared.equipmentPool).toContainEqual(reference.equipment.clothing);
    const blank = clearGuidanceLoadout(prepared, pupil);
    expect(blank.style.stances[0].name).toBe('');
    expect(blank.style.stances[0].autoName).toBe(true);
    expect(
      blank.style.stances
        .flatMap((stance) => stance.techniques)
        .every((technique) => technique === ''),
    ).toBe(true);
    expect(blank.style.conditionalCycles).toEqual([]);
    expect(blank.equipment).toEqual({ talismans: [], artefacts: [] });
    expect(blank.knownTechniques).toEqual(prepared.knownTechniques);
    expect(blank.equipmentPool).toEqual(prepared.equipmentPool);
    const fighter = guidanceData.makeGuidanceFighter(pupil, blank);
    expect(fighter.socialStats.artefactslots).toBeGreaterThanOrEqual(
      reference.equipment.artefacts.length,
    );
    expect(fighter.socialStats.talismanslots).toBeGreaterThanOrEqual(
      reference.equipment.talismans.length,
    );
    expect(reference).toEqual(original);
  });

  it('supports mono-school pools without losing the reference solution', () => {
    const pupil = { ...disciple, school: 'weapon' as const };
    const sampled = guidanceData.prepareDiscipleGuidance(pupil);
    const prepared = getGuidanceReferences(pupil)
      .map((reference) => prepareGuidanceReference(pupil, sampled, reference, true, flags))
      .find(Boolean);
    if (!prepared) throw new Error('Missing mono-school reference');
    for (const known of prepared.knownTechniques) {
      const type = techniqueMap[known.name].type;
      expect(
        type === 'none' ||
          type === pupil.school ||
          (Array.isArray(type) && type.includes(pupil.school)),
      ).toBe(true);
    }
    expect(
      prepared.style.stances
        .flatMap((stance) => stance.techniques)
        .filter(Boolean)
        .every((name) => prepared.knownTechniques.some((known) => known.name === name)),
    ).toBe(true);
  });

  it('rejects a Meridian Opening reference that needs both talismans from the reported save', () => {
    const sampled = guidanceData.prepareDiscipleGuidance(disciple);
    const reference = getGuidanceReferences(disciple).find((candidate) =>
      prepareGuidanceReference(disciple, sampled, candidate, false, flags),
    );
    if (!reference) throw new Error('Missing usable reference');
    const equipment = {
      ...reference.equipment,
      talismans: [{ name: 'Te Jinshu Insignia+ (II)' }, { name: 'Metal Shard Talisman (II)' }],
    };
    expect(
      prepareGuidanceReference(disciple, sampled, { ...reference, equipment }, false, flags),
    ).toBeUndefined();
  });

  it('rejects unknown gear and illegal technique repetitions before simulation', () => {
    const sampled = guidanceData.prepareDiscipleGuidance(disciple);
    const reference = getGuidanceReferences(disciple)[0];
    expect(
      prepareGuidanceReference(
        disciple,
        sampled,
        {
          ...reference,
          equipment: { ...reference.equipment, clothing: { name: 'missing-guidance-item' } },
        },
        false,
        flags,
      ),
    ).toBeUndefined();
    const name = reference.style.stances[0].techniques.find(Boolean);
    if (!name) throw new Error('Missing technique');
    expect(
      prepareGuidanceReference(
        disciple,
        sampled,
        {
          ...reference,
          style: {
            ...reference.style,
            stances: [{ name: 'Invalid', techniques: Array.from({ length: 20 }, () => name) }],
          },
        },
        false,
        flags,
      ),
    ).toBeUndefined();
  });

  it.each([
    'meridianOpening',
    'qiCondensation',
    'coreFormation',
    'pillarCreation',
    'lifeFlourishing',
  ] as const)(
    'offers a trial at or above 75% strength in %s',
    (realm) => {
      const pupil: SectDisciple = {
        ...disciple,
        realm,
        school: 'weapon',
      };
      const originalTarget = guidanceData.createGuidanceTarget;
      const proofs = new Map<
        NonNullable<ReturnType<typeof originalTarget>>,
        NonNullable<SectDisciple['guidance']>
      >();
      vi.spyOn(guidanceData, 'createGuidanceTarget').mockImplementation((...args) => {
        const target = originalTarget(...args);
        if (target) proofs.set(target, args[1]);
        return target;
      });
      const request = createGuidanceRequest(pupil, flags, `reference-test:${realm}`);
      expect(request).toBeDefined();
      const proof = request && proofs.get(request.target);
      if (!request || !proof) throw new Error('Missing proven trial');
      expect(request.profile.equipment).toEqual({ talismans: [], artefacts: [] });
      expect(
        request.profile.style.stances.flatMap((stance) => stance.techniques).every((name) => !name),
      ).toBe(true);
      expect(request.target.weakeningFactor).toBeGreaterThanOrEqual(0.75);
      expect(request.target.weakeningFactor).toBeLessThanOrEqual(1);
      expect(request.profile.knownTechniques).toEqual(proof.knownTechniques);
      const required = [
        proof.equipment?.clothing,
        ...(proof.equipment?.talismans ?? []),
        ...(proof.equipment?.artefacts ?? []),
        proof.equipment?.mount,
      ].filter((item) => item !== undefined);
      for (const item of required) expect(request.profile.equipmentPool).toContainEqual(item);
      const rebuilt = { ...request.profile, equipment: proof.equipment, style: proof.style };
      const puppet = beastPuppetTypes.find((entry) => entry.id === request.target.puppetId);
      if (!puppet) throw new Error('Missing puppet');
      for (const sample of [0]) {
        const rng = new Prando(`guidance-calibration:${pupil.id}:${puppet.id}:${sample}`);
        const random = Math.random;
        Math.random = () => rng.next();
        const restore = setExpressionRandomSource(Math.random);
        try {
          let combat = initCombat(
            guidanceData.makeGuidanceCombat(
              pupil,
              rebuilt,
              puppet,
              request.target.targetTier,
              flags,
              request.target.weakeningFactor,
            ),
            flags,
            [],
          );
          for (let round = 0; round < 50 && !combat.combatState; round++)
            combat = advanceRoundBurst(beginRound(combat), dropRenderOutput);
          if (combat.combatState !== 'victory') expect(request.target.weakeningFactor).toBe(0.75);
        } finally {
          Math.random = random;
          restore();
        }
      }
    },
    120000,
  );
});
