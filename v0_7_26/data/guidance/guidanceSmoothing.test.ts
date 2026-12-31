import { expect, it } from 'vitest';
import { readFileSync, writeFileSync } from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { realms } from '../../types/realm';
import { tournamentMonsters } from '../monsters/tournament/tournament';
import { condensationArts } from '../items/condensationArt/condensationArts';
import { cycleOfNineArt } from '../items/condensationArt/cycleOfNineArt';
import {
  applyGuidanceBuild,
  applyTournamentGuidanceBuild,
  fighterSchool,
  getGuidanceBuilds,
} from './guidanceLibrary';
import { benchmarkGuidance, hasUsableRotation } from './guidanceBenchmark';
import {
  canonicalGuidanceBuild,
  type GuidanceBuild,
  stableJson,
} from '../../../firebase/functions/src/guidanceBuildModel';
import {
  decodeGuidanceLibrary,
  encodeGuidanceLibrary,
} from '../../../firebase/functions/src/guidanceBuildCodec';
import {
  guidanceCorrection,
  guidanceSurvivalCorrection,
  guidanceOutlierScore,
  medianRating,
} from './guidanceSmoothing';

it('leaves ordinary builds alone and partially corrects both tails with bounded modifiers', () => {
  for (const value of [0.5, 1, 2]) expect(guidanceCorrection(value, 1)).toBe(1);
  expect(guidanceCorrection(8, 1)).toBe(0.5);
  expect(guidanceCorrection(0, 1)).toBe(2);
  expect(guidanceCorrection(4, 1)).toBeCloseTo(Math.sqrt(0.5), 4);
  expect(guidanceCorrection(0.25, 1)).toBeCloseTo(Math.sqrt(2), 4);
  expect(() => guidanceCorrection(NaN, 1)).toThrow();
  expect(medianRating([1, 100, 2, 3])).toBe(2.5);
  expect(guidanceSurvivalCorrection(30, 10)).toBeLessThan(guidanceCorrection(30, 10));
  expect(guidanceSurvivalCorrection(15, 10)).toBe(1);
  expect(guidanceOutlierScore(1, 1)).toBe(0);
});

// Open brackets can draw any template in the realm. Exercise each distinct set
// of starting stats. Difficulty cancels out of tournament Power. Legacy builds
// inherit the template's gear, so check each of those loadouts individually.
function checkTournamentRotation(build: GuidanceBuild) {
  const seen = new Set<string>();
  const seed = `guidance-smoothing-v1:${build.realm}:${build.school}`;
  let fights = 0;
  for (const template of tournamentMonsters) {
    if (template.realm !== build.realm) continue;
    if (build.equipment) {
      const key = JSON.stringify([
        template.realmProgress,
        template.battleLength,
        template.statMultipliers,
        template.affinities,
        template.qiDroplets,
        template.spawnCondition,
      ]);
      if (seen.has(key)) continue;
      seen.add(key);
    }
    const fighter = applyTournamentGuidanceBuild(template, build);
    if (!fighter) throw new Error(`Unusable tournament style: ${build.realm}:${build.school}`);
    const rating = benchmarkGuidance(fighter, seed);
    fights++;
    if (!hasUsableRotation(rating)) {
      return {
        fights,
        failure: {
          seed,
          template: template.name,
          opener: build.style.stances[0].techniques,
          power: rating.power,
          failedCasts: rating.failedCasts,
          failedTechniques: rating.failedTechniques,
        },
      };
    }
  }
  if (!fights) throw new Error(`Missing tournament templates: ${build.realm}`);
  return { fights };
}

it('rejects the shard-starved puppet rotation from #16528 at tournament Power', () => {
  const shield = 'Fleeting Shield';
  const replicate = 'Replicate Materials';
  const repair = 'Repair Puppets';
  const gale = 'Suppressing Gale';
  const downpour = [shield, replicate, gale, shield, 'Crushing Downpour', repair];
  const openers = [
    [shield, replicate, shield, 'Forge Unstable Automaton', shield, 'Forge Scrap Collector'],
    [shield, replicate, shield, 'Hammer Foe', shield, 'Forge Unstable Guardian'],
    [shield, replicate, shield, repair, shield, 'Forge Lightning Rod'],
    [shield, replicate, shield, gale, shield, gale],
    [shield, repair, shield, replicate, shield, repair],
  ];
  const rotation = [
    downpour,
    [shield, replicate, 'Hammer Foe', shield, 'Hammer Foe', repair],
    downpour,
  ];
  const stances = [...openers, ...rotation];
  const build: GuidanceBuild = {
    realm: 'coreFormation',
    school: 'multiSchool',
    balance: { hp: 1, power: 1.4787 },
    equipment: {
      clothing: {
        name: 'Skydrawing Remnant S (IV)',
        harmonyAugment: { type: 'forge', quality: 3 },
      },
      artefacts: [
        { name: 'Remnant Saber S (IV)', harmonyAugment: { type: 'enhancingEcho', quality: 1 } },
      ],
      talismans: [{ name: 'Metal Shard Talisman (III)' }],
    },
    style: {
      name: '',
      id: '',
      stances: stances.map((techniques, index) => ({
        name: `s${index}`,
        techniques,
        stanceRule:
          index < openers.length
            ? { kind: 'opener', position: index }
            : { kind: 'rotation', position: index - openers.length },
      })),
    },
    knownTechniques: [...new Set(stances.flat())].map((name) => ({ name })),
  };
  expect(checkTournamentRotation(build).failure?.failedTechniques).toEqual(
    expect.arrayContaining(['Fleeting Shield:Metal Shard', 'Suppressing Gale:Clouds']),
  );
});

// Catch changes to combat or tournament stats between library exports.
it.skipIf(!!process.env.GUIDANCE_SMOOTHING_FILE)(
  'can cast every bundled rotation at tournament Power',
  () => {
    const builds = realms.flatMap((realm) => getGuidanceBuilds(realm, undefined));
    expect(builds.length).toBeGreaterThan(0);
    const failures = builds.map((build) => checkTournamentRotation(build).failure).filter(Boolean);
    expect(failures).toEqual([]);
  },
  120000,
);

// Explicit export entry point, following guidanceCatalog.test.ts. Never runs
// calibration during ordinary tests or gameplay. The exporter supplies a temp file.
it.skipIf(!process.env.GUIDANCE_SMOOTHING_FILE)(
  'calibrates the selected download',
  () => {
    const path = process.env.GUIDANCE_SMOOTHING_FILE;
    if (!path) throw new Error('Missing export file');
    const builds = decodeGuidanceLibrary(JSON.parse(gunzipSync(readFileSync(path)).toString())).map(
      canonicalGuidanceBuild,
    );
    const started = performance.now();
    let fights = 0;
    const rejected = new Set<GuidanceBuild>();
    const groups = new Set(builds.map((build) => `${build.realm}:${build.school}`));
    for (const group of groups) {
      const seed = `guidance-smoothing-v1:${group}`;
      // The open bracket can put a mixed style on any template in its realm.
      const templates = tournamentMonsters.filter(
        (enemy) =>
          `${enemy.realm}:multiSchool` === group ||
          `${enemy.realm}:${fighterSchool(enemy)}` === group,
      );
      if (!templates.length) throw new Error(`Missing authored templates: ${group}`);
      const baselines = templates.map((enemy) => ({
        enemy,
        rating: benchmarkGuidance(enemy, seed),
      }));
      fights += baselines.length;
      const damage = medianRating(baselines.map((entry) => entry.rating.earlyDamagePerRound));
      const survival = medianRating(baselines.map((entry) => entry.rating.rounds));
      // Choose the actual authored fighter closest to both medians, deterministically.
      baselines.sort((a, b) => {
        const distance = (entry: typeof a) =>
          Math.abs(entry.rating.earlyDamagePerRound - damage) / Math.max(damage, 1) +
          Math.abs(entry.rating.rounds - survival) / survival;
        return distance(a) - distance(b) || a.enemy.name.localeCompare(b.enemy.name, 'en');
      });
      for (const build of builds.filter((build) => `${build.realm}:${build.school}` === group)) {
        const measure = () => {
          fights++;
          return benchmarkGuidance(applyGuidanceBuild(baselines[0].enemy, build), seed);
        };
        let rating = measure();
        // Legacy uploads did not identify the art. Only substitute a compatible
        // art for missing data, and keep the exact one that passed the benchmark.
        if (
          build.equipment &&
          !build.equipment.condensationArt &&
          realms.indexOf(build.realm) >= realms.indexOf('coreFormation') &&
          rating.failedCasts > 0
        ) {
          for (const art of condensationArts) {
            if (
              art.name === cycleOfNineArt.name ||
              realms.indexOf(art.realm) > realms.indexOf(build.realm)
            )
              continue;
            build.equipment.condensationArt = { name: art.name };
            const alternative = measure();
            if (hasUsableRotation(alternative)) {
              rating = alternative;
              break;
            }
          }
        }
        const rejectFailedRotation = (result: typeof rating) => {
          if (hasUsableRotation(result)) return false;
          console.log(
            'Rejected guidance rotation',
            group,
            result.failedCasts,
            result.successfulCasts,
            result.failedTechniques,
          );
          rejected.add(build);
          return true;
        };
        if (rejectFailedRotation(rating)) continue;
        const hp = guidanceSurvivalCorrection(rating.rounds, survival);
        const power = guidanceCorrection(rating.earlyDamagePerRound, damage);
        if (hp !== 1 || power !== 1) {
          build.balance = { hp, power };
          const after = measure();
          if (rejectFailedRotation(after)) continue;
          const damageBefore = guidanceOutlierScore(rating.earlyDamagePerRound, damage);
          const damageAfter = guidanceOutlierScore(after.earlyDamagePerRound, damage);
          const survivalBefore = guidanceOutlierScore(rating.rounds, survival);
          const survivalAfter = guidanceOutlierScore(after.rounds, survival);
          // Health thresholds and power-based sustain make these axes nonlinear.
          // Keep only corrections that help an outlier without worsening the other axis.
          const improved =
            damageAfter <= damageBefore &&
            survivalAfter <= survivalBefore &&
            (damageAfter < damageBefore || survivalAfter < survivalBefore);
          if (!improved) delete build.balance;
        }
        // Calibration compares against authored enemies. Validate the final
        // retained modifiers at the player Power used by the tournament draw.
        const tournament = checkTournamentRotation(build);
        fights += tournament.fights;
        if (tournament.failure) {
          console.log('Rejected tournament rotation', tournament.failure);
          rejected.add(build);
        }
      }
    }
    const retained = builds.filter((build) => !rejected.has(build));
    const corrected = retained.filter((build) => build.balance).length;
    const packed = encodeGuidanceLibrary(retained);
    expect(decodeGuidanceLibrary(packed)).toEqual(retained);
    writeFileSync(path, gzipSync(stableJson(packed), { level: 9 }));
    process.stdout.write(
      `Guidance smoothing ${JSON.stringify({ builds: retained.length, rejected: rejected.size, corrected, fights, seconds: (performance.now() - started) / 1000 })}\n`,
    );
  },
  120000,
);
