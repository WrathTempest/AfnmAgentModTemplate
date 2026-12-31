import Prando from 'prando';
import { describe, expect, it } from 'vitest';
import { BattleSimulation } from '../../../battle/simulation';
import { autoBuildBattleFormation } from '../../../battle/content';
import { sectBattleBuilds, sectBattleLoadout } from '../../../battle/sectBuilds';
import { sectRaidContent } from '../../../battle/sectRaids';
import type { BattleRosterUnit } from '../../../types/battle';
import type { Realm } from '../../../types/realm';
import { findQuestBattle } from '../sectBattleQuests';

const builds = Object.values(sectBattleBuilds).flat();
function rosterAt(realm: Realm, frontlineOnly: boolean): BattleRosterUnit[] {
  const available = frontlineOnly
    ? builds.filter((build) => ['fist', 'blood'].includes(build.arts.martial.school))
    : builds;
  return builds.map((_, index) => {
    const build = available[index % available.length];
    const arts = sectBattleLoadout(build, 'outerDisciple');
    return {
      id: 'mission-' + index,
      source: 'sectMember',
      sourceId: String(index),
      availability: 'available',
      knownArts: Object.values(arts).map((art) => art.name),
      unlockedSlots: ['martial', 'special', 'utility'],
      unit: { name: build.name, primarySchool: arts.martial.school, realm, image: {}, arts },
    };
  });
}

function play(id: string, realm: Realm, frontlineOnly: boolean) {
  const raid = findQuestBattle(id, realm);
  if (!raid) throw new Error('Missing mission: ' + id);
  const { catalogue, encounters } = sectRaidContent(raid, realm);
  const encounter = encounters[0];
  const roster = rosterAt(realm, frontlineOnly);
  const rng = new Prando(73);
  const originalRandom = Math.random;
  const formation = (() => {
    try {
      Math.random = () => rng.next();
      return autoBuildBattleFormation(
        encounter,
        { name: 'Mission regression', units: [], treasures: [] },
        roster,
      );
    } finally {
      Math.random = originalRandom;
    }
  })();
  const simulation = BattleSimulation.create(catalogue, encounter, roster, formation, 73);
  simulation.advance(110);
  const originals = simulation.state.actors.filter(
    (actor) => actor.side === 'ally' && actor.ownerId === undefined,
  );
  return {
    outcome: simulation.state.result?.outcome,
    deployed: originals.length,
    survivors: originals.filter((actor) => actor.hp > 0).length,
  };
}

describe('mission composition pressure', () => {
  it.each<{ id: string; realm: Realm }>([
    { id: 'qiCondensation:stopTheFoothillAdvance', realm: 'qiCondensation' },
    { id: 'coreFormation:destroyTheAzuriteOverseer', realm: 'coreFormation' },
  ])('$id rewards ranged and support coverage over a melee-only force', ({ id, realm }) => {
    const mixed = play(id, realm, false);
    expect(mixed.outcome).toBe('victory');
    expect(mixed.survivors).toBeGreaterThan(0);
    expect(mixed.survivors).toBeLessThan(mixed.deployed);
    expect(play(id, realm, true).outcome).toBe('defeat');
  });
});
