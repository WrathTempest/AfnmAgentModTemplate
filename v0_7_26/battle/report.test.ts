import { describe, expect, it } from 'vitest';
import type { BattleArt } from '../types/battleArt';
import type { BattleRosterUnit, BattleUnitDefinition, BattleUnitResult } from '../types/battle';
import type { BattleActor, BattleCatalogue } from '../types/battleSimulation';
import { BattleSimulation } from './simulation';
import { createBattleStart } from './replay';
import { emptyStatistics } from './rules';
import { characterMap } from '../data/characters/characters';
import { aeiMaName } from '../data/characters/aeiMa/aeiMaFlags';
import {
  battleReportEntryValue,
  battleReportArtName,
  battleReportUnitName,
  groupBattleReportArts,
  groupBattleReportContributors,
  groupBattleReportDamageSources,
  groupBattleReportUnits,
  isBattleReportSummon,
  sampleBattleReport,
  sumBattleStatistics,
} from './report';
import { rainBasin } from '../data/items/battleTreasures/rainBasin';
import { thornMirror } from '../data/items/battleTreasures/thornMirror';
import { battleTreasureMap } from '../data/items/battleTreasures/battleTreasures';
import { setGlobalTranslations, t } from '../util/translation';
function fixture() {
  const art: BattleArt = {
    displayName: 'Golden Protector',
    name: 'guard strike',
    icon: '',
    type: 'martial',
    school: 'fist',
    role: 'protector',
    targetting: {
      target: 'enemy',
      range: 'far',
      count: 1,
      selection: 'closest',
    },
    castTime: 0.2,
    cooldown: 0,
    effects: [
      {
        kind: 'damage',
        amount: { value: 250, stat: undefined },
      },
    ],
  };
  const definition: BattleUnitDefinition = {
    name: 'Alice',
    image: {},
    realm: 'qiCondensation',
    primarySchool: 'fist',
    stats: { maxhp: 1000, power: 100, maxbarrier: 600, speed: 2 },
    arts: { martial: art },
  };
  const roster: BattleRosterUnit[] = [
    {
      id: 'alice',
      source: 'sectMember',
      sourceId: 'alice',
      unit: definition,
      availability: 'available',
      knownArts: [art.name],
      unlockedSlots: ['martial'],
    },
  ];
  const enemy: BattleArt = {
    ...art,
    name: 'enemy strike',
    effects: [
      {
        kind: 'damage',
        amount: { value: 10, stat: undefined },
      },
    ],
  };
  const catalogue: BattleCatalogue = {
    arts: { [art.name]: art, [enemy.name]: enemy },
    buffs: {},
    enemies: {
      enemy: { ...definition, name: 'Enemy', arts: { martial: enemy } },
    },
  };
  const encounter = {
    name: 'test',
    description: '',
    background: '',
    width: 20,
    depth: 8,
    capacity: 1,
    deploymentArea: { x: 0, y: 0, width: 9, depth: 8 },
    enemies: [{ unit: 'enemy', position: { x: 6, y: 4 } }],
  };
  const formation = {
    name: '',
    treasures: [],
    units: [{ rosterUnitId: 'alice', position: { x: 4, y: 4 } }],
  };
  const initial = createBattleStart(catalogue, encounter, roster, formation, 42);
  const simulation = BattleSimulation.create(catalogue, encounter, roster, formation, 42);
  return { catalogue, initial, simulation, roster };
}
function resultUnit(actor: BattleActor): BattleUnitResult {
  return {
    unitId: actor.id,
    rosterUnitId: actor.rosterUnitId,
    name: actor.definition.name,
    side: actor.side,
    survived: actor.hp > 0,
    statistics: actor.statistics,
    artStatistics: actor.artStatistics,
  };
}
describe('battle reports', () => {
  it('translates generated activation labels and their buff names separately', () => {
    setGlobalTranslations({
      '{name} Activation': '{name} Auslösung',
      'Storm Mantle:buff': 'Sturmmantel',
    });
    try {
      expect(t(battleReportArtName('Storm Mantle Activation'))).toBe('Sturmmantel Auslösung');
    } finally {
      setGlobalTranslations({});
    }
  });

  it('separates treasure output from triggering units once, including graph samples', () => {
    const { simulation, roster } = fixture();
    const actor = simulation.state.actors[0];
    const first: BattleUnitResult = {
      ...resultUnit(actor),
      statistics: { ...emptyStatistics(), damage: 130, healing: 60, damageTaken: 25 },
      artStatistics: {
        [thornMirror.name]: { ...emptyStatistics(), damage: 30, damageTaken: 25 },
        [rainBasin.name]: { ...emptyStatistics(), healing: 40 },
      },
    };
    const second: BattleUnitResult = {
      ...first,
      unitId: 999,
      statistics: { ...emptyStatistics(), damage: 70, healing: 20 },
      artStatistics: {
        [thornMirror.name]: { ...emptyStatistics(), damage: 20 },
        [rainBasin.name]: { ...emptyStatistics(), healing: 20 },
      },
    };
    const units = [first, second];
    const original = structuredClone(units);
    const entries = groupBattleReportContributors(units, [actor], roster, battleTreasureMap);
    const mirror = entries.find((entry) => entry.treasure?.name === thornMirror.name);
    const basin = entries.find((entry) => entry.treasure?.name === rainBasin.name);
    expect(mirror?.statistics.damage).toBe(50);
    expect(basin?.statistics.healing).toBe(60);
    expect(mirror?.statistics.damageTaken).toBe(0);
    expect(entries.filter((entry) => entry.treasure?.name === rainBasin.name)).toHaveLength(1);
    expect(sumBattleStatistics(entries.map((entry) => entry.statistics))).toEqual(
      sumBattleStatistics(units.map((unit) => unit.statistics)),
    );
    for (const metric of [
      'damage',
      'healing',
      'damageTaken',
    ] satisfies import('./report').BattleReportMetric[])
      for (const entry of entries)
        expect(battleReportEntryValue(units, entry, metric)).toBe(entry.statistics[metric]);
    expect(units).toEqual(original);
  });
  it('uses reserve archetype names for generated characters, including individual units', () => {
    const { simulation, roster } = fixture();
    const alice = simulation.state.actors[0];
    const bob = {
      ...alice,
      id: 999,
      rosterUnitId: 'bob',
      definition: { ...alice.definition, name: 'Bob' },
    };
    const members = [resultUnit(alice), resultUnit(bob)];
    const groups = groupBattleReportUnits(members, [alice, bob], roster);
    expect(groups).toHaveLength(1);
    expect(groups[0].name).toBe('Golden Protector');
    expect(groupBattleReportUnits([members[1]], [bob], roster)[0].name).toBe('Golden Protector');
    expect(battleReportUnitName(members[0], alice, roster)).toBe('Golden Protector');
    const changed = {
      ...bob,
      definition: {
        ...bob.definition,
        arts: {
          martial: { ...bob.definition.arts.martial, name: 'another build' },
        },
      },
    };
    expect(groupBattleReportUnits(members, [alice, changed], roster)).toHaveLength(2);
  });
  it('keeps authored characters named and separates them from generated units with the same build', () => {
    const { simulation, roster } = fixture();
    const original = simulation.state.actors[0];
    const character = characterMap[aeiMaName];
    if (!character) throw new Error('Expected the authored Aei Ma character');
    const named = {
      ...original,
      id: 999,
      rosterUnitId: 'named-member',
      definition: {
        ...original.definition,
        name: character.name,
        displayName: character.displayName,
      },
    };
    const namedMember: BattleRosterUnit = {
      ...roster[0],
      id: 'named-member',
      sourceId: character.name,
      unit: named.definition,
    };
    const namedResult = {
      ...resultUnit(named),
      name: character.displayName ?? character.name,
    };
    const members = [...roster, namedMember];
    expect(battleReportUnitName(namedResult, named, members)).toEqual(
      character.displayName ?? character.name,
    );
    const groups = groupBattleReportUnits(
      [resultUnit(original), namedResult],
      [original, named],
      members,
    );
    expect(groups).toHaveLength(2);
    expect(groups.map((group) => group.name)).toEqual([
      'Golden Protector',
      character.displayName ?? character.name,
    ]);
  });
  it('keeps the player and each named character on individual report lines', () => {
    const { simulation, roster } = fixture();
    const original = simulation.state.actors[0];
    const character = characterMap[aeiMaName];
    if (!character) throw new Error('Expected the authored Aei Ma character');

    const player = {
      ...original,
      id: 100,
      rosterUnitId: 'player',
      definition: { ...original.definition, name: 'Dao Guan', displayName: 'Dao Guan' },
    };
    const named = {
      ...original,
      id: 101,
      rosterUnitId: 'named-one',
      definition: {
        ...original.definition,
        name: character.name,
        displayName: character.displayName,
      },
    };
    const secondNamed = { ...named, id: 102, rosterUnitId: 'named-two' };
    const playerMember: BattleRosterUnit = {
      ...roster[0],
      id: 'player',
      source: 'player',
      sourceId: 'player',
      unit: player.definition,
    };
    const namedMembers: BattleRosterUnit[] = [named, secondNamed].map((actor) => ({
      ...roster[0],
      id: actor.rosterUnitId,
      source: 'character',
      sourceId: character.name,
      unit: actor.definition,
    }));
    const groups = groupBattleReportUnits(
      [resultUnit(original), resultUnit(player), resultUnit(named), resultUnit(secondNamed)],
      [original, player, named, secondNamed],
      [...roster, playerMember, ...namedMembers],
    );

    expect(groups).toHaveLength(4);
    expect(groups.map((group) => group.units)).toEqual([
      [resultUnit(original)],
      [resultUnit(player)],
      [resultUnit(named)],
      [resultUnit(secondNamed)],
    ]);
  });
  it('groups a summon type across different owners and identifies enemy summons for survival counts', () => {
    const { simulation } = fixture();
    const original = simulation.state.actors[0];
    const first = {
      ...original,
      id: 30,
      ownerId: 1,
      rosterUnitId: undefined,
      definition: { ...original.definition, name: 'Sword Creation' },
    };
    const second = { ...first, id: 31, ownerId: 2 };
    expect(
      groupBattleReportUnits([resultUnit(first), resultUnit(second)], [first, second]),
    ).toHaveLength(1);
    expect(
      isBattleReportSummon({
        ...resultUnit(first),
        side: 'enemy',
        summoned: true,
      }),
    ).toBe(true);
    expect(isBattleReportSummon({ ...resultUnit(first), side: 'enemy' }, first)).toBe(true);
    expect(
      isBattleReportSummon({
        ...resultUnit(original),
        side: 'enemy',
        summoned: false,
      }),
    ).toBe(false);
  });
  it('samples real unit and art totals through the fractional ending time without mutating replay inputs', () => {
    const { simulation, catalogue, initial } = fixture();
    simulation.advance(20);
    const result = simulation.state.result;
    if (!result) throw new Error('Expected a completed battle');
    const frozen = structuredClone(initial);
    const timeline = sampleBattleReport(catalogue, initial, result);
    expect(initial).toEqual(frozen);
    expect(timeline.points[0]).toBe(0);
    expect(timeline.points[timeline.points.length - 1]).toBe(result.duration);
    const allies = timeline.units.filter((unit) => unit.side === 'ally');
    const entry = groupBattleReportUnits(allies, timeline.actors)[0];
    const art = groupBattleReportArts(allies, catalogue.arts).find(
      (candidate) => candidate.artName === 'guard strike',
    );
    if (!art) throw new Error('Expected art attribution');
    const last = timeline.samples[timeline.samples.length - 1];
    expect(battleReportEntryValue(last, entry, 'damage')).toBe(entry.statistics.damage);
    expect(battleReportEntryValue(last, art, 'damage')).toBe(entry.statistics.damage);
    const incoming = groupBattleReportDamageSources(allies, timeline.units, timeline.actors);
    expect(
      incoming.reduce(
        (sum, source) => sum + battleReportEntryValue(last, source, 'damageTaken'),
        0,
      ),
    ).toBe(allies[0].statistics.damageTaken);
    const attackers = incoming.filter((source) => source.statistics.damageTaken > 0);
    expect(attackers.every((source) => source.units.every((unit) => unit.side === 'enemy'))).toBe(
      true,
    );
    expect(attackers.reduce((sum, source) => sum + source.statistics.damageTaken, 0)).toBe(
      allies[0].statistics.damageTaken,
    );
    expect(timeline.samples[0].every((unit) => unit.statistics.damage === 0)).toBe(true);
  });
});
