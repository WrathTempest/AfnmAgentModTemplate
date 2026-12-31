import { canonicalGuidanceBuild } from '../../../firebase/functions/src/guidanceBuildModel';
import { describe, expect, it } from 'vitest';
import {
  getGuidanceBuilds,
  createOpenGuidanceDraw,
  applyGuidanceBuild,
  applyTournamentGuidanceBuild,
  fighterSchool,
  GuidanceStyleDraw,
} from './guidanceLibrary';
import type { GuidanceBuild } from '../../../firebase/functions/src/guidanceBuildModel';
import { techniques } from '../techniques/techniques';
import { tournamentBloodII } from '../monsters/tournament/bloodII/tournamentBloodII';
import { tournamentCelestialIII } from '../monsters/tournament/celestialIII/celestialIII';
import { tournamentWeaponIV } from '../monsters/tournament/weaponIV/weaponIV';
import { cycleOfNineArt } from '../items/condensationArt/cycleOfNineArt';
import { theDistillingFurnaceArt } from '../items/condensationArt/theDistillingFurnaceArt';
import { benchmarkGuidance, hasUsableRotation } from './guidanceBenchmark';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import { getExpectedPower } from '../../util/entityUtils';
import { selectNextStoredStance } from '../../combat/playerStanceHandling';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { brutalFistRobePlusII } from '../items/clothing/brutalFistRobe';
import { hundredYearBlade } from '../items/artefacts/thousandYearBlade';
import {
  decodeGuidanceLibrary,
  encodeGuidanceLibrary,
} from '../../../firebase/functions/src/guidanceBuildCodec';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';

it('requires at least one successful technique and rejects even one failure', () => {
  expect(hasUsableRotation({ successfulCasts: 100, failedCasts: 1 })).toBe(false);
  expect(hasUsableRotation({ successfulCasts: 0, failedCasts: 0 })).toBe(false);
  expect(hasUsableRotation({ successfulCasts: 1, failedCasts: 0 })).toBe(true);
});

it('rejects the light-starved tournament rotation from #16217 during export', () => {
  const names = [
    'Guardian Star',
    'Dawning Rage',
    'Heavenly Blast',
    'Nightime Fury',
    'Lunar Regalia',
  ];
  const candidate: GuidanceBuild = {
    realm: 'qiCondensation',
    school: 'celestial',
    equipment: {
      clothing: { name: 'Nightshade Robe+ (III)' },
      talismans: [{ name: 'Protection Talisman (III)' }],
      artefacts: [{ name: 'Skyfall Bow' }],
    },
    style: {
      id: '',
      name: '',
      stances: [{ name: 's0', techniques: names, stanceRule: { kind: 'rotation', position: 0 } }],
    },
    knownTechniques: names.map((name) => ({ name })),
  };
  const template = tournamentCelestialIII[0];
  const seed = 'guidance-smoothing-v1:qiCondensation:celestial';
  const rating = benchmarkGuidance(applyGuidanceBuild(template, candidate), seed);
  expect(rating.failedTechniques).toEqual(
    expect.arrayContaining([
      'Dawning Rage:Sunlight',
      'Heavenly Blast:Sunlight',
      'Nightime Fury:Moonlight',
      'Lunar Regalia:Moonlight',
    ]),
  );
  expect(hasUsableRotation(rating)).toBe(false);
  expect(hasUsableRotation(benchmarkGuidance(template, seed))).toBe(true);
  expect(
    getGuidanceBuilds(candidate.realm, candidate.school).map((entry) => entry.style),
  ).not.toContainEqual(candidate.style);
});

const blood = techniques.filter(
  (technique) => technique.realm === 'bodyForging' && technique.type === 'blood',
);
const weapon = techniques.find(
  (technique) => technique.realm === 'bodyForging' && technique.type === 'weapon',
);
const build = (index: number, realm: GuidanceBuild['realm'] = 'meridianOpening'): GuidanceBuild => {
  const stanceTechniques = Array.from(
    { length: getTechniqueSlots(realm) },
    (_, offset) => blood[(index + offset) % blood.length].name,
  );
  return {
    realm,
    school: 'blood',
    style: {
      id: '',
      name: '',
      stances: [
        {
          name: `s${index}`,
          techniques: stanceTechniques,
          stanceRule: { kind: 'rotation', position: 0 },
        },
        {
          name: 'next',
          techniques: [...stanceTechniques].reverse(),
          stanceRule: { kind: 'rotation', position: 1 },
        },
      ],
    },
    knownTechniques: stanceTechniques.map((name) => ({ name })),
  };
};

describe('bundled guidance styles', () => {
  it('excludes single-stance styles from school and open draws even in old bundles', () => {
    const single = build(0);
    single.style.stances.pop();
    const eligible = build(1);
    expect(getGuidanceBuilds('meridianOpening', 'blood', [], [single, eligible])).toEqual([
      eligible,
    ]);
    expect(
      new GuidanceStyleDraw('empty').pick('meridianOpening', 'blood', [], [single]),
    ).toBeUndefined();
    expect(createOpenGuidanceDraw('meridianOpening', 'empty', [single])()).toBeUndefined();
  });

  it('restores a full droplet pool and art buffs for submitted and legacy fighters', () => {
    const candidate = build(0);
    candidate.realm = 'coreFormation';
    candidate.school = 'weapon';
    for (const stance of candidate.style.stances) {
      stance.techniques.push(blood[0].name, blood[1].name);
    }
    const template = tournamentWeaponIV[0];
    const legacy = createEnemyCombatEntity(applyGuidanceBuild(template, candidate), {});
    expect(legacy.stats.qiDroplets).toBe(cycleOfNineArt.maxDroplets);
    candidate.equipment = {
      condensationArt: { name: theDistillingFurnaceArt.name },
      clothing: {
        name: brutalFistRobePlusII.name,
        harmonyAugment: { type: 'returningCycle', quality: 4 },
      },
      talismans: [],
      artefacts: [],
    };
    const [decoded] = decodeGuidanceLibrary(encodeGuidanceLibrary([candidate]));
    const entity = createEnemyCombatEntity(applyGuidanceBuild(template, decoded), {});
    expect(entity.stats.qiDroplets).toBeGreaterThan(theDistillingFurnaceArt.maxDroplets);
    expect(entity.maxqiDroplets).toBe(entity.stats.qiDroplets);
    expect(getVariablesFromEntity(entity).get('dropletCostReduction')).toBe(1);
  });

  it('round trips smoothing without changing identity and multiplies template stats', () => {
    const candidate = build(0);
    candidate.balance = { hp: 1.5, power: 0.6 };
    const [decoded] = decodeGuidanceLibrary(encodeGuidanceLibrary([candidate]));
    expect(decoded.balance).toEqual(candidate.balance);
    expect(canonicalGuidanceBuild(decoded).balance).toBeUndefined();
    const template = { ...tournamentBloodII[0], statMultipliers: { hp: 2, power: 3 } };
    const fighter = applyGuidanceBuild(template, decoded);
    expect(fighter.statMultipliers?.hp).toBe(3);
    expect(fighter.statMultipliers?.power).toBeCloseTo(1.8);
    expect(template.statMultipliers).toEqual({ hp: 2, power: 3 });
  });

  it.each([tournamentBloodII[0], tournamentCelestialIII[0], tournamentWeaponIV[0]])(
    'uses 150% of player base Power with existing modifiers for $realm tournaments',
    (template) => {
      const fighter = { ...template, statMultipliers: { hp: 2, power: 1.2 } };
      const candidate = build(0, fighter.realm);
      candidate.balance = { hp: 1.5, power: 0.6 };
      candidate.equipment = { talismans: [], artefacts: [] };
      const guided = applyTournamentGuidanceBuild(fighter, candidate);
      if (!guided) throw new Error('Missing tournament fighter');
      const baseline = applyGuidanceBuild(fighter, candidate);
      const stats = createEnemyCombatEntity(guided, {}).stats;
      expect(stats.power).toBeCloseTo(
        getExpectedPower(fighter.realm, fighter.realmProgress) * 1.5 * 1.2 * 0.6,
      );
      expect(stats.maxhp).toBe(createEnemyCombatEntity(baseline, {}).stats.maxhp);
    },
  );

  it('restores selected tournament equipment after a storage round trip', () => {
    const candidate = build(0);
    candidate.equipment = {
      clothing: {
        name: brutalFistRobePlusII.name,
        harmonyAugment: { type: 'returningCycle', quality: 4 },
      },
      talismans: [],
      artefacts: [{ name: hundredYearBlade.name }],
    };
    const [decoded] = decodeGuidanceLibrary(encodeGuidanceLibrary([candidate]));
    if (!decoded) throw new Error('Missing decoded build');
    const template = {
      ...tournamentBloodII[0],
      talismans: [{ name: 'Template Talisman' }],
      mount: { name: 'Template Mount' },
    };
    const fighter = applyGuidanceBuild(template, decoded);
    expect(fighter.clothing).toEqual(candidate.equipment.clothing);
    expect(fighter.talismans).toEqual([]);
    expect(fighter.artefacts).toEqual(candidate.equipment.artefacts);
    expect(fighter.mount).toBeUndefined();
    expect(createEnemyCombatEntity(fighter, {}).artefacts).toHaveLength(1);
    const legacy = applyGuidanceBuild(template, build(0));
    expect(legacy.clothing).toEqual(template.clothing);
    expect(legacy.talismans).toEqual(template.talismans);
    expect(legacy.artefacts).toEqual(template.artefacts);
    expect(legacy.mount).toEqual(template.mount);
  });
  it('identifies the school of authored tournament fighters without affinity fields', () => {
    expect(fighterSchool(tournamentBloodII[0])).toBe('blood');
  });
  it('matches realm and school, drops missing/modded techniques, and respects tournament school restrictions', () => {
    if (!weapon) throw new Error('Missing weapon technique');
    const mixed = build(0);
    mixed.style.stances[0].techniques[0] = weapon.name;
    const modded = build(0);
    modded.style.stances[0].techniques[0] = 'Mod-only Technique';
    const source = [build(0), mixed, modded];
    expect(getGuidanceBuilds('meridianOpening', 'blood', [], source)).toEqual([source[0]]);
    expect(getGuidanceBuilds('meridianOpening', 'multiSchool', [], source)).toEqual([
      { ...mixed, school: 'multiSchool' },
    ]);
    expect(getGuidanceBuilds('meridianOpening', 'multiSchool', ['weapon'], source)).toEqual([]);
    expect(getGuidanceBuilds('qiCondensation', 'blood', [], source)).toEqual([]);
    expect(getGuidanceBuilds('meridianOpening', 'cloud', [], source)).toEqual([]);
    expect(getGuidanceBuilds('meridianOpening', 'blood', ['weapon'], source)).toEqual([source[0]]);
  });
  it('splits open draws evenly across mixed and all pure styles, regardless of legacy labels or pool sizes', () => {
    if (!weapon) throw new Error('Missing weapon technique');
    const mixed = build(0);
    mixed.style.stances[0].techniques[0] = weapon.name;
    const other = build(0);
    for (const stance of other.style.stances) stance.techniques.fill(weapon.name);
    const source = [mixed, build(0), build(1), other];
    const draw = () =>
      Array.from({ length: 6 }, createOpenGuidanceDraw('meridianOpening', 'open', source));
    const choices = draw();
    expect(draw()).toEqual(choices);
    expect(choices.map((choice) => choice?.school).sort()).toEqual([
      'blood',
      'blood',
      'multiSchool',
      'multiSchool',
      'multiSchool',
      'weapon',
    ]);
    expect(new Set(choices.map((choice) => choice?.style))).toHaveLength(4);
    for (const only of [mixed, other]) {
      const pick = createOpenGuidanceDraw('meridianOpening', 'one-pool', [only]);
      expect([pick()?.style, pick()?.style]).toEqual([only.style, only.style]);
    }
    expect(createOpenGuidanceDraw('qiCondensation', 'empty', source)()).toBeUndefined();
  });
  it('excludes a Core Formation build carrying the Life Flourishing mirror from the tournament draw', () => {
    const candidate = build(0);
    candidate.realm = 'coreFormation';
    for (const stance of candidate.style.stances) {
      stance.techniques = Array(getTechniqueSlots(candidate.realm)).fill(blood[0].name);
    }
    const mirrorBuild = {
      ...candidate,
      equipment: { talismans: [], artefacts: [{ name: 'Prismatic Tide Mirror S' }] },
    };
    expect(
      getGuidanceBuilds(candidate.realm, candidate.school, [], [mirrorBuild, candidate]),
    ).toEqual([candidate]);
  });
  it('filters guidance builds whose stances do not fill their realm slots', () => {
    const short = build(0);
    short.style.stances[0].techniques.pop();

    expect(getGuidanceBuilds('meridianOpening', 'blood', [], [short])).toEqual([]);
  });
  it('only permits an empty community pool to use the roster in Body Forging', () => {
    expect(applyTournamentGuidanceBuild(tournamentBloodII[0], undefined)).toBeUndefined();
  });
  it('cycles through exactly the available community styles, deterministically', () => {
    const source = [build(0), build(1), build(2)];
    const draw = new GuidanceStyleDraw('tournament-seed');
    const choices = Array.from({ length: 6 }, () =>
      draw.pick('meridianOpening', 'blood', [], source),
    );
    expect(new Set(choices.slice(0, 3))).toEqual(new Set(source));
    expect(choices.slice(0, 3)).toEqual(choices.slice(3));
    const same = new GuidanceStyleDraw('tournament-seed');
    expect(
      Array.from({ length: 6 }, () => same.pick('meridianOpening', 'blood', [], source)),
    ).toEqual(choices);
  });
  it('resolves the normal player-style combat selector while keeping the fighter stats and identity', () => {
    const template = tournamentBloodII[0];
    const candidate = build(0);
    candidate.style.stances.unshift({
      name: 'opener',
      techniques: [blood[1].name],
      stanceRule: { kind: 'opener', position: 0 },
    });
    candidate.knownTechniques.push({ name: blood[1].name });
    const fighter = applyGuidanceBuild(template, candidate);
    expect(fighter.name).toBe(template.name);
    expect(fighter.realmProgress).toBe(template.realmProgress);
    expect(fighter.stances[0].techniques[0].name).toBe(blood[1].name);
    expect(fighter.playerStyleStances).toEqual(candidate.style.stances);
    expect(fighter.stanceRotation).toEqual([]);
    const combat = createEnemyCombatEntity(fighter, {});
    expect(combat.enemyStanceData).toBeDefined();
    if (!combat.enemyStanceData) throw new Error('Missing style selection state');
    const variables = getVariablesFromEntity(combat);
    expect(
      selectNextStoredStance(
        fighter.playerStyleStances ?? [],
        fighter.playerStyleCycles ?? [],
        combat.enemyStanceData,
        variables,
      )?.name,
    ).toBe('opener');
    expect(
      selectNextStoredStance(
        fighter.playerStyleStances ?? [],
        fighter.playerStyleCycles ?? [],
        combat.enemyStanceData,
        variables,
      )?.name,
    ).toBe('s0');
  });
});
