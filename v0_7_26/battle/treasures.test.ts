import { describe, expect, it } from 'vitest';
import type { BattleArt, BattleBuff } from '../types/battleArt';
import type {
  BattleEncounter,
  BattleFormation,
  BattleRosterUnit,
  BattleUnitDefinition,
} from '../types/battle';
import type { BattleCatalogue } from '../types/battleSimulation';
import { BattleSimulation } from './simulation';
import { createBattleStart, replayBattle } from './replay';
import { battleTreasureSlots, reconcileBattleTreasures } from './treasures';
import { battleTreasureMap, battleTreasures } from '../data/items/battleTreasures/battleTreasures';
import { jadeCanopy } from '../data/items/battleTreasures/jadeCanopy';
import { fractureBell } from '../data/items/battleTreasures/fractureBell';
import { rainBasin } from '../data/items/battleTreasures/rainBasin';
import { emberTally } from '../data/items/battleTreasures/emberTally';
import { thornMirror } from '../data/items/battleTreasures/thornMirror';
import { shelterChime } from '../data/items/battleTreasures/shelterChime';
import { beastwardStandard } from '../data/items/battleTreasures/beastwardStandard';
import { outpostSignalLantern } from '../data/items/battleTreasures/outpostSignalLantern';
import { starwatchRelayLens } from '../data/items/battleTreasures/starwatchRelayLens';
import { wayfarersRainJar } from '../data/items/battleTreasures/wayfarersRainJar';
import { lastLineGong } from '../data/items/battleTreasures/lastLineGong';
import { siegefireHammer } from '../data/items/battleTreasures/siegefireHammer';
import { surveyorsCleansingCenser } from '../data/items/battleTreasures/surveyorsCleansingCenser';
import { rallyStandard } from '../data/items/battleTreasures/rallyStandard';
import { crimsonDividendTally } from '../data/items/battleTreasures/crimsonDividendTally';
import { describeBattleTreasure } from './describeTreasure';
import { battleVfxEvents, selectBattleArtVfx } from './vfx';
import { groupBattleReportContributors, sumBattleStatistics } from './report';

const idle: BattleArt = {
  name: 'Idle',
  icon: '',
  type: 'martial',
  school: 'none',
  role: 'protector',
  targetting: { target: 'self' },
  castTime: 0,
  cooldown: 1,
  effects: [],
};
const attack: BattleArt = {
  ...idle,
  name: 'Hit everyone',
  targetting: { target: 'enemy', type: 'all' },
  effects: [{ kind: 'damage', amount: { value: 220, stat: undefined } }],
};

function fixture(
  treasures: string[],
  enemyTreasures: string[] = [],
  hostile = idle,
  martial = idle,
) {
  const unit: BattleUnitDefinition = {
    name: 'Unit',
    realm: 'qiCondensation',
    primarySchool: 'none',
    image: {},
    stats: { maxhp: 1000, maxbarrier: 600, power: 100, speed: 0 },
    arts: { martial },
  };
  const roster: BattleRosterUnit[] = ['one', 'two'].map((id) => ({
    id,
    source: 'sectMember',
    sourceId: id,
    unit,
    availability: 'available',
    knownArts: [martial.name],
    unlockedSlots: ['martial'],
  }));
  const formation: BattleFormation = {
    name: 'Test',
    treasures,
    units: [
      { rosterUnitId: 'one', position: { x: 2, y: 1 } },
      { rosterUnitId: 'two', position: { x: 2, y: 11 } },
    ],
  };
  const encounter: BattleEncounter = {
    name: 'Test',
    description: '',
    background: '',
    width: 24,
    depth: 12,
    deploymentArea: { x: 0, y: 0, width: 10, depth: 12 },
    capacity: 2,
    enemies: [{ unit: 'enemy', position: { x: 20, y: 6 } }],
    treasures: enemyTreasures,
  };
  const catalogue: BattleCatalogue = {
    arts: { [martial.name]: martial, [hostile.name]: hostile },
    buffs: {},
    treasures: battleTreasureMap,
    enemies: {
      enemy: {
        ...unit,
        stats: { maxhp: 10000, maxbarrier: 600, power: 100, speed: 0 },
        arts: { martial: hostile },
      },
    },
  };
  const initial = createBattleStart(catalogue, encounter, roster, formation, 42);
  return { catalogue, initial, simulation: replayBattle(catalogue, initial) };
}

describe('battle treasures', () => {
  it("boosts allies' movement speed beyond the Action Speed bonus with the Rally Standard", () => {
    const marchingArt: BattleArt = {
      ...idle,
      targetting: { target: 'enemy', range: 'touch', count: 1 },
    };
    const { simulation } = fixture([rallyStandard.name], [], idle, marchingArt);
    const allies = simulation.state.actors.filter((actor) => actor.side === 'ally');
    for (const ally of allies) {
      ally.base.speed = 2;
      ally.speed = 2;
    }

    simulation.advance(0.1);

    for (const ally of allies) expect(ally.speed).toBeCloseTo(3.6);
    expect(allies.map((ally) => simulation.getStatBonuses(ally.id)?.actionSpeed)).toEqual([
      20, 20,
    ]);
    expect(allies.map((ally) => simulation.getStatBonuses(ally.id)?.movementSpeed)).toEqual([
      50, 50,
    ]);

    simulation.advance(8);
    expect(allies.map((ally) => ally.speed)).toEqual([2, 2]);
  });

  it('rescues each wounded ally once with the Outpost Signal Lantern', () => {
    const { simulation } = fixture([outpostSignalLantern.name], [], attack);
    const ally = simulation.state.actors[0];
    ally.hp = 400;
    simulation.advance(0.1);
    expect(ally.hp).toBe(330);
    expect(ally.barrier).toBe(180);
    simulation.advance(1);
    expect(ally.hp).toBe(290);
    expect(ally.barrier).toBe(0);
  });

  it('shares the Relay Lens Martial counter across the army and preserves its cooldown on resume', () => {
    const martial: BattleArt = {
      ...idle,
      effects: [{ kind: 'barrier', amount: { value: 1, stat: undefined } }],
    };
    const { simulation, catalogue } = fixture([starwatchRelayLens.name], [], idle, martial);
    for (const ally of simulation.state.actors.filter((actor) => actor.side === 'ally'))
      ally.maxFinisherQi = 1000;
    simulation.advance(3.1);
    expect(
      simulation.state.visuals
        .filter((event) => event.kind === 'finisherQi' && event.treasure)
        .map((event) => event.amount),
    ).toEqual([8, 8]);
    const resumed = new BattleSimulation(catalogue, simulation.snapshot());
    resumed.advance(3);
    expect(resumed.state.treasures?.[0].progress['0:side'].uses).toBe(1);
    resumed.advance(4.1);
    expect(resumed.state.treasures?.[0].progress['0:side'].uses).toBe(2);
  });

  it('directs the Rain Jar to the three most injured allies', () => {
    const { initial, catalogue } = fixture([wayfarersRainJar.name]);
    initial.encounter.capacity = 5;
    for (let index = 0; index < 3; index++) {
      const id = `extra-${index}`;
      initial.roster.push({ ...initial.roster[0], id, sourceId: id });
      initial.formation.units.push({ rosterUnitId: id, position: { x: 2, y: 3 + index * 2 } });
    }
    const simulation = replayBattle(catalogue, initial);
    const allies = simulation.state.actors.filter((actor) => actor.side === 'ally');
    [400, 500, 600, 700, 1000].forEach((health, index) => {
      allies[index].hp = health;
    });
    simulation.advance(8.1);
    expect(allies.map((ally) => ally.hp)).toEqual([480, 580, 680, 700, 1000]);
    const tooltip = describeBattleTreasure(wayfarersRainJar)[0]
      .effects.join(' ')
      .replace(/<[^>]+>/g, '');
    expect(tooltip).toContain('up to 3 allies');
    expect(tooltip).toContain('8%');
    expect(tooltip).toContain('lowest health percentage');
  });

  it('rallies only surviving allies when the Last Line Gong sounds', () => {
    const { simulation } = fixture([lastLineGong.name], [], attack);
    simulation.state.actors[0].hp = 100;
    simulation.state.actors[1].hp = 500;
    simulation.state.actors[1].maxFinisherQi = 1000;
    simulation.advance(0.1);
    expect(simulation.state.actors[0].defeated).toBe(true);
    expect(simulation.state.actors[1].hp).toBe(400);
    expect(
      simulation.state.visuals
        .filter((event) => event.kind === 'finisherQi' && event.treasure)
        .map((event) => [event.target, event.amount]),
    ).toEqual([[2, 10]]);
  });

  it('concentrates Siegefire Hammer damage on the enemy with the most Health', () => {
    const martial: BattleArt = {
      ...idle,
      effects: [{ kind: 'barrier', amount: { value: 1, stat: undefined } }],
    };
    const { initial, catalogue } = fixture([siegefireHammer.name], [], idle, martial);
    initial.encounter.enemies.push({ unit: 'enemy', position: { x: 21, y: 10 } });
    const simulation = replayBattle(catalogue, initial);
    const enemies = simulation.state.actors.filter((actor) => actor.side === 'enemy');
    enemies[0].hp = 4000;
    simulation.advance(3.1);
    expect(enemies.map((enemy) => enemy.hp)).toEqual([4000, 9800]);
  });

  it('cleanses hostile stacks and wards every ally with the Surveyor censer', () => {
    const affliction: BattleBuff = { name: 'Test Affliction', icon: '', canStack: true };
    const curse: BattleArt = {
      ...attack,
      name: 'Test Curse',
      cooldown: 100,
      effects: [
        {
          kind: 'createBuff',
          amount: { value: 5, stat: undefined },
          buff: affliction,
        },
      ],
    };
    const { simulation, catalogue } = fixture([surveyorsCleansingCenser.name], [], curse);
    catalogue.buffs[affliction.name] = affliction;
    simulation.advance(0.1);
    const allies = simulation.state.actors.filter((actor) => actor.side === 'ally');
    expect(allies.map((ally) => ally.resources['Test Affliction'].stacks)).toEqual([5, 5]);
    simulation.advance(10);
    expect(allies.map((ally) => ally.resources['Test Affliction'].stacks)).toEqual([2, 2]);
    expect(allies.map((ally) => ally.barrier)).toEqual([36, 36]);
  });

  it('repays damage as healing with a separate Dividend Tally cooldown for each ally', () => {
    const { simulation } = fixture([crimsonDividendTally.name], [], idle, attack);
    const allies = simulation.state.actors.filter((actor) => actor.side === 'ally');
    for (const ally of allies) ally.hp = 500;
    simulation.advance(0.1);
    expect(allies.map((ally) => ally.hp)).toEqual([577, 577]);
    simulation.advance(1);
    expect(allies.map((ally) => ally.hp)).toEqual([577, 577]);
  });

  it('pulses the Beastward Standard across the whole army once per interval after resuming', () => {
    const { simulation, catalogue } = fixture([beastwardStandard.name]);
    const allies = simulation.state.actors.filter((actor) => actor.side === 'ally');
    for (const ally of allies) {
      ally.hp = 500;
      ally.barrier = 0;
      expect(simulation.getStatBonuses(ally.id)?.damageReduction).toBe(5);
    }
    simulation.advance(14.9);
    expect(allies.map((ally) => ally.hp)).toEqual([500, 500]);
    const resumed = new BattleSimulation(catalogue, simulation.snapshot());
    resumed.advance(0.2);
    const restored = resumed.state.actors.filter((actor) => actor.side === 'ally');
    expect(restored.map((ally) => ally.hp)).toEqual([540, 540]);
    expect(restored.map((ally) => ally.barrier)).toEqual([72, 72]);
    resumed.advance(1);
    expect(restored.map((ally) => ally.hp)).toEqual([540, 540]);
  });

  it('reports actual treasure damage, healing and Barrier separately from the triggering units', () => {
    const { simulation } = fixture([rainBasin.name, fractureBell.name, thornMirror.name], [], {
      ...attack,
      effects: [{ kind: 'damage', amount: { value: 100, stat: undefined } }],
    });
    simulation.advance(6.1);
    simulation.withdraw();
    const result = simulation.state.result;
    if (!result) throw new Error('Expected a finished battle');
    const allies = result.units.filter((unit) => unit.side === 'ally');
    const entries = groupBattleReportContributors(
      allies,
      simulation.state.actors,
      [],
      battleTreasureMap,
    );
    expect(
      entries.find((entry) => entry.treasure?.name === rainBasin.name)?.statistics.healing,
    ).toBeGreaterThan(0);
    expect(
      entries.find((entry) => entry.treasure?.name === fractureBell.name)?.statistics.barrier,
    ).toBeGreaterThan(0);
    expect(
      entries.find((entry) => entry.treasure?.name === thornMirror.name)?.statistics.damage,
    ).toBeGreaterThan(0);
    expect(sumBattleStatistics(entries.map((entry) => entry.statistics))).toEqual(
      sumBattleStatistics(allies.map((unit) => unit.statistics)),
    );
  });
  it('preserves authored restoration VFX on the source activation and resolved heal', () => {
    const { simulation } = fixture([rainBasin.name]);
    simulation.state.actors[0].hp = 500;
    simulation.advance(6.1);
    const activation = simulation.state.visuals.find(
      (event) => event.kind === 'treasure' && event.art.name === rainBasin.name,
    );
    const heal = simulation.state.visuals.find(
      (event) => event.kind === 'heal' && event.art.name === rainBasin.name,
    );
    if (!activation || !heal) throw new Error('Expected the basin to activate and heal');
    for (const event of [activation, heal]) {
      const selections = selectBattleArtVfx(event.art, true);
      expect(selections).toHaveLength(1);
      expect(selections[0].definition.name).toBe('monsoon');
      expect(selections[0].choreography.impact.frames).toBeGreaterThan(1);
      expect(selectBattleArtVfx({ ...event.art, vfx: [] }, true)[0].definition.name).toBe(
        'monsoon',
      );
    }
    expect(
      battleVfxEvents(simulation.state.visuals, simulation.state.actors).map(({ event }) => event),
    ).toContain(heal);
    expect(
      battleVfxEvents(simulation.state.visuals, simulation.state.actors).map(({ event }) => event),
    ).not.toContain(activation);
  });

  it('uses the reflected projectile choreography for treasure retaliation', () => {
    const { simulation } = fixture([thornMirror.name], [], attack);
    simulation.advance(0.2);
    const retaliation = simulation.state.visuals.find(
      (event) => event.kind === 'damage' && event.art.name === thornMirror.name,
    );
    if (!retaliation) throw new Error('Expected mirror retaliation');
    const selections = selectBattleArtVfx(retaliation.art, false);
    expect(selections).toHaveLength(1);
    expect(selections[0].action.name).toBe('Reflected Ward');
    expect(selections[0].choreography.material?.kind).toBe('projectile');
    expect(selections[0].choreography.travel).toBeGreaterThan(0);
  });

  it('validates both sides and preserves empty slots', () => {
    expect(battleTreasureSlots(battleTreasureMap, ['', jadeCanopy.name])[0].slot).toBe(1);
    expect(() =>
      battleTreasureSlots(battleTreasureMap, [jadeCanopy.name, jadeCanopy.name]),
    ).toThrow();
    expect(() => battleTreasureSlots(battleTreasureMap, [], ['missing'])).toThrow();
    expect(() => battleTreasureSlots(battleTreasureMap, ['', '', '', ''])).toThrow();
    const { initial } = fixture([]);
    const formation = {
      ...initial.formation,
      treasures: [jadeCanopy.name, jadeCanopy.name, fractureBell.name, rainBasin.name],
    };
    expect(reconcileBattleTreasures(formation, [jadeCanopy]).treasures).toEqual([
      jadeCanopy.name,
      '',
      '',
    ]);
  });

  it('reduces damage for every friendly unit and keeps enemy passives separate', () => {
    const { simulation } = fixture([jadeCanopy.name], [jadeCanopy.name], attack);
    simulation.advance(0.1);
    expect(
      simulation.state.actors.filter((unit) => unit.side === 'ally').map((unit) => unit.hp),
    ).toEqual([802, 802]);
    for (const unit of simulation.state.actors)
      expect(simulation.getStatBonuses(unit.id)?.damageReduction).toBe(10);
    expect(fixture([], [jadeCanopy.name]).simulation.getStatBonuses(1)?.damageReduction).toBe(0);
  });

  it('grants the threshold barrier independently once per unit, including after resume', () => {
    const { simulation, catalogue } = fixture([fractureBell.name], [], attack);
    simulation.advance(2.1);
    const allies = simulation.state.actors.filter((unit) => unit.side === 'ally');
    expect(allies.map((unit) => unit.barrier)).toEqual([120, 120]);
    expect(allies.map((unit) => unit.hp)).toEqual([340, 340]);
    const resumed = new BattleSimulation(catalogue, simulation.snapshot());
    for (const unit of resumed.state.actors.filter((unit) => unit.side === 'ally')) {
      unit.hp = 600;
      unit.barrier = 0;
    }
    resumed.advance(1);
    expect(
      resumed.state.actors.filter((unit) => unit.side === 'ally').map((unit) => unit.barrier),
    ).toEqual([0, 0]);
    expect(
      Object.values(resumed.state.treasures?.[0].progress ?? {}).map((progress) => progress.uses),
    ).toEqual([1, 1]);
  });

  it('does not rescue lethal hits or trigger from barrier-only damage', () => {
    const { simulation } = fixture([fractureBell.name], [], attack);
    simulation.state.actors[0].hp = 100;
    simulation.state.actors[1].barrier = 600;
    simulation.advance(0.1);
    expect(simulation.state.actors[0].defeated).toBe(true);
    expect(simulation.state.treasures?.[0].progress).toEqual({});
  });

  it('heals the lowest-health unit across the battlefield on a shared pulse', () => {
    const { simulation, catalogue } = fixture([rainBasin.name]);
    simulation.state.actors[0].hp = 900;
    simulation.state.actors[1].hp = 100;
    simulation.advance(5.9);
    const resumed = new BattleSimulation(catalogue, simulation.snapshot());
    simulation.advance(0.2);
    resumed.advance(0.2);
    expect(simulation.snapshot()).toEqual(resumed.snapshot());
    expect(simulation.state.actors[0].hp).toBe(900);
    expect(simulation.state.actors[1].hp).toBe(140);
    expect(
      simulation.state.visuals.some(
        (event) => event.kind === 'heal' && event.treasure?.slot === 0 && event.target === 2,
      ),
    ).toBe(true);
  });

  it('counts Martials independently and grants Qi every third release', () => {
    const martial: BattleArt = {
      ...idle,
      effects: [{ kind: 'barrier', amount: { value: 1, stat: undefined } }],
    };
    const { simulation } = fixture([emberTally.name], [], idle, martial);
    for (const unit of simulation.state.actors.slice(0, 2)) unit.maxFinisherQi = 1000;
    simulation.advance(2.1);
    expect(
      simulation.state.visuals
        .filter((event) => event.kind === 'finisherQi' && event.treasure)
        .map((event) => event.amount),
    ).toEqual([6, 6]);
  });

  it('retaliates against actual attackers with per-unit cooldowns and no reflection loop', () => {
    const { simulation } = fixture([thornMirror.name], [thornMirror.name], attack);
    simulation.advance(0.1);
    expect(simulation.state.actors[2].hp).toBe(10000 - 132);
    expect(
      simulation.state.visuals.filter((event) => event.kind === 'damage' && event.treasure).length,
    ).toBe(2);
    simulation.advance(1);
    expect(simulation.state.actors[2].hp).toBe(10000 - 132);
  });

  it('shares side cooldowns and sends Barrier to every friendly unit', () => {
    const { simulation } = fixture([shelterChime.name]);
    const special: BattleArt = {
      ...idle,
      name: 'Special',
      type: 'special',
      effects: [{ kind: 'barrier', amount: { value: 1, stat: undefined } }],
    };
    for (const unit of simulation.state.actors.slice(0, 2)) unit.definition.arts.special = special;
    simulation.advance(0.1);
    expect(simulation.state.visuals.filter((event) => event.kind === 'treasure').length).toBe(1);
    expect(
      simulation.state.visuals
        .filter((event) => event.kind === 'barrier' && event.treasure)
        .map((event) => event.amount),
    ).toEqual([30, 30]);
  });

  it('applies passives and reactions to enemy reinforcements and friendly summons', () => {
    const { initial, catalogue } = fixture([jadeCanopy.name, fractureBell.name], [jadeCanopy.name]);
    const summon: BattleArt = {
      ...idle,
      name: 'Summon',
      cooldown: 100,
      effects: [
        {
          kind: 'summon',
          amount: { value: 1, stat: undefined },
          maxActive: 1,
          unit: {
            name: 'Creation',
            image: {},
            school: 'none',
            arts: { martial: idle },
            behaviour: 'stationary',
            stats: {
              maxhp: { value: 1000, stat: undefined },
              maxbarrier: { value: 600, stat: undefined },
              power: { value: 100, stat: undefined },
              speed: { value: 0, stat: undefined },
            },
          },
        },
      ],
    };
    initial.roster[0].unit = { ...initial.roster[0].unit, arts: { martial: summon } };
    initial.roster[0].knownArts = [summon.name];
    initial.encounter.waves = [{ delay: 1, units: [{ unit: 'enemy', position: { x: 21, y: 9 } }] }];
    const simulation = replayBattle(catalogue, initial);
    simulation.advance(1.1);
    const creation = simulation.state.actors.find((unit) => unit.ownerId !== undefined);
    expect(creation).toBeDefined();
    for (const unit of simulation.state.actors)
      expect(simulation.getStatBonuses(unit.id)?.damageReduction).toBe(10);
    expect(simulation.state.actors.filter((unit) => unit.side === 'enemy')).toHaveLength(2);
    if (!creation) throw new Error('Expected a summoned unit');
    creation.hp = 600;
    const enemy = simulation.state.actors.find((unit) => unit.side === 'enemy');
    if (!enemy) throw new Error('Expected an enemy');
    enemy.definition.arts.martial = attack;
    enemy.nextAction = simulation.time;
    simulation.advance(0.1);
    expect(creation.hp).toBe(402);
    expect(creation.barrier).toBe(120);
  });

  it('allows defeat reactions to protect surviving allies', () => {
    const { initial, catalogue } = fixture([shelterChime.name], [], attack);
    if (!initial.treasures) throw new Error('Expected captured treasures');
    initial.treasures[shelterChime.name].triggeredEffects = [
      {
        trigger: 'defeated',
        once: true,
        effects: [{ kind: 'barrier', amount: { value: 100, stat: undefined } }],
      },
    ];
    const simulation = replayBattle(catalogue, initial);
    simulation.state.actors[0].hp = 100;
    simulation.advance(0.1);
    expect(simulation.state.actors[0].defeated).toBe(true);
    expect(simulation.state.actors[1].hp).toBe(880);
    expect(
      simulation.state.visuals
        .filter((event) => event.kind === 'barrier' && event.treasure)
        .map((event) => event.target),
    ).toEqual([2]);
  });

  it('starts units at full Health when a treasure increases maximum Health', () => {
    const { initial, catalogue } = fixture([jadeCanopy.name]);
    if (!initial.treasures) throw new Error('Expected captured treasures');
    initial.treasures[jadeCanopy.name].stats = { maxhp: { value: 0.2, stat: 'maxhp' } };
    const simulation = replayBattle(catalogue, initial);
    expect(simulation.state.actors[0].maxhp).toBe(1200);
    expect(simulation.state.actors[0].hp).toBe(1200);
    expect(simulation.state.actors[2].maxhp).toBe(10000);
  });

  it('freezes treasure definitions and reproduces the full battle from its saved inputs', () => {
    const { initial, catalogue } = fixture(
      [jadeCanopy.name, fractureBell.name, thornMirror.name],
      [],
      attack,
    );
    const first = replayBattle(catalogue, initial);
    const changed: BattleCatalogue = { ...catalogue, treasures: {} };
    const replay = replayBattle(changed, initial);
    first.advance(3.5);
    replay.advance(3.5);
    expect(first.snapshot()).toEqual(replay.snapshot());
    const legacy = {
      ...initial,
      treasures: undefined,
      formation: { ...initial.formation, treasures: [] },
    };
    expect(replayBattle(changed, legacy).state.treasures).toEqual([]);
  });

  it('describes every authored effect with resolved placeholders and relative amounts', () => {
    for (const treasure of battleTreasures) {
      const text = describeBattleTreasure(treasure)
        .flatMap((section) => [...section.effects, ...section.notes, section.cooldown ?? ''])
        .join(' ');
      expect(text.length).toBeGreaterThan(15);
      expect(text).not.toMatch(/[{};]/);
    }
    expect(describeBattleTreasure(fractureBell)[0].effects.join(' ')).toContain('20%');
    expect(describeBattleTreasure(rainBasin)[0].effects.join(' ')).toContain('4%');
    expect(describeBattleTreasure(thornMirror)[0].effects.join(' ')).toContain('30%');
    expect(describeBattleTreasure(emberTally)[0].effects.join(' ')).toContain('6');
  });

  it('keeps activation thresholds and per-ally limits distinct from shared cooldowns', () => {
    const bell = describeBattleTreasure(fractureBell)[0];
    expect(bell.effects.join(' ')).toContain('50%');
    expect(bell.notes).toEqual(['Each ally can trigger this effect once per battle.']);
    expect(describeBattleTreasure(thornMirror)[0].cooldown).toBe(
      'Each ally has a separate cooldown of <num>4s</num> for this effect.',
    );
    expect(describeBattleTreasure(shelterChime)[0].cooldown).toBe(
      'All allies share the <num>8s</num> cooldown for this effect.',
    );
    expect(describeBattleTreasure(rainBasin)[0].effects.join(' ')).toContain(
      'Every <num>6s</num>, heal',
    );
    expect(describeBattleTreasure(jadeCanopy)[0].effects).toEqual([
      'Grant <num>+10%</num> Damage Reduction to all allies.',
    ]);
    expect(describeBattleTreasure(emberTally)[0].effects).toEqual([
      'After an ally uses <num>3</num> Martials, grant that ally <num>6</num> Finisher Qi.',
    ]);
  });
});
