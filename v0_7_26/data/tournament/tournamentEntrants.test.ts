import { describe, it, expect, afterEach } from 'vitest';

import { clearTournamentEntrants, entrant, tournamentEntrants } from './tournamentEntrants';
import { addTournamentConfig, tournamentConfig, tournamentConfigs } from './configs';
import { shenHendaArenaI } from './configs/shenHendaArenaI';
import { shenHendaArenaIII } from './configs/shenHendaArenaIII';
import { lingxiGianName } from '../characters/lingxiGian/lingxiGianFlags';
import type { EnemyEntity } from '../../types/entity';
import { getTechniqueSlots } from '../../util/getTechniqueSlots';
import { getTechniqueTypes } from '../../util/techniqueTypes';
import { createEnemyCombatEntity } from '../../util/createEnemyCombatEntity';
import { getExpectedPower } from '../../util/entityUtils';
import { getGuidanceBuilds } from '../guidance/guidanceLibrary';

/**
 * The field used to be drawn at random and stored in full: 63 whole builds in redux
 * and in every save written for the rest of the tournament. It is now drawn from a
 * seed and derived on demand, which only works if the same seed always produces the
 * same fighters, down to their names and sprites.
 */

const ID = 'diao-gian-liangtiao-1';

afterEach(() => clearTournamentEntrants());

/** Everything about a fighter that the draw decides. */
const drawn = (field: EnemyEntity[]) =>
  field.map((f) => ({
    name: f.name,
    displayName: f.displayName,
    image: f.image,
  }));

describe('tournamentEntrants', () => {
  it('splits Shen Henda open fields between mixed and pure builds and keeps festivals single-school', () => {
    const schools = (fighter: EnemyEntity) =>
      new Set(
        fighter.stances
          .flatMap((stance) => stance.techniques.flatMap(getTechniqueTypes))
          .filter((school) => school !== 'none'),
      );
    const field = tournamentEntrants({ tournamentId: shenHendaArenaIII.id, seed: 12345 });
    const draws = field.map(schools);
    expect(draws).toHaveLength(63);
    expect([31, 32]).toContain(draws.filter((set) => set.size > 1).length);
    expect(
      new Set(draws.filter((set) => set.size === 1).flatMap((set) => [...set])).size,
    ).toBeGreaterThan(1);
    const festival = tournamentEntrants({ tournamentId: 'diao-gian-shenhenda-3', seed: 12345 });
    expect(festival).toHaveLength(63);
    for (const fighter of festival) expect([...schools(fighter)]).toEqual(['cloud']);
  });

  it('draws Tao Wei without the Life Flourishing mirror in the reported Core Formation bracket', () => {
    const tournamentId = 'shen-henda-arena-4';
    const field = tournamentEntrants({ tournamentId, seed: 116131786 });
    const fighter = entrant(field, 'tournament_shen-henda-arena-4_Tao_507236097');
    expect(fighter?.realm).toBe('coreFormation');
    expect(fighter?.artefacts?.map((item) => item.name) ?? []).not.toContain(
      'Prismatic Tide Mirror S',
    );
  });

  it('draws a full bracket of 63', () => {
    expect(tournamentEntrants({ tournamentId: ID, seed: 12345 }).length).toBe(63);
  });

  it('reserves the player slot in a 32-person tournament', () => {
    const id = 'small-test-bracket';
    addTournamentConfig({ ...shenHendaArenaI, id, entrantCount: 32 });
    expect(tournamentEntrants({ tournamentId: id, seed: 12345 })).toHaveLength(31);
  });

  it.each([true, false])(
    'retains the champion when named entrants exceed capacity (roster: %s)',
    (hasRoster) => {
      const id = `small-named-bracket-${hasRoster}`;
      const template = shenHendaArenaI.roster()[0];
      const champion: EnemyEntity = { ...template, name: 'seeded-champion' };
      const others = Array.from({ length: 5 }, (_, index): EnemyEntity => ({
        ...template,
        name: `named-${index}`,
      }));
      addTournamentConfig({
        ...shenHendaArenaI,
        id,
        entrantCount: 4,
        guaranteedWinner: champion.name,
        roster: () => (hasRoster ? [template] : []),
      });

      const field = tournamentEntrants({
        tournamentId: id,
        seed: 4,
        characterFighters: [...others, champion],
      });
      expect(field).toHaveLength(3);
      expect(field[2]).toBe(champion);
      expect(new Set(field.map((fighter) => fighter.name)).size).toBe(3);
    },
  );

  it('keeps Body Forging stances at 150% of player Power while Guidance has no submissions', () => {
    const rotation = (fighter: EnemyEntity) =>
      fighter.stances.map((stance) => stance.techniques.map((technique) => technique.name));
    const rotations = tournamentConfig(ID)!.roster().map(rotation);
    const field = tournamentEntrants({ tournamentId: ID, seed: 606 });
    expect(field).toHaveLength(63);
    for (const fighter of field) {
      expect(rotations).toContainEqual(rotation(fighter));
      expect(createEnemyCombatEntity(fighter, {}).stats.power).toBeCloseTo(
        getExpectedPower(fighter.realm, fighter.realmProgress) * 1.5,
      );
    }
  });

  it.each(
    tournamentConfigs.filter((config) => !config.rosterOnly && config.realm !== 'bodyForging'),
  )('fills $id entirely with community builds', (config) => {
    const field = tournamentEntrants({ tournamentId: config.id, seed: 1277305514 });
    expect(field).toHaveLength((config.entrantCount ?? 64) - 1);
    expect(field.every((fighter) => fighter.playerStyleStances?.length)).toBe(true);
  });

  it('gives the reported Ying Meihua semifinalist a calibrated community style (#16543)', () => {
    const tournamentId = 'ying-meihua-liangtiao-2';
    const field = tournamentEntrants({ tournamentId, seed: 1277305514 });
    const peng = entrant(field, 'tournament_ying-meihua-liangtiao-2_Peng_456005552');
    if (!peng) throw new Error('Missing Peng Chao');
    expect(peng.playerStyleStances?.length).toBeGreaterThan(1);
    const power = createEnemyCombatEntity(peng, {}).stats.power;
    const base = getExpectedPower(peng.realm, peng.realmProgress) * 1.5;
    const builds = getGuidanceBuilds(peng.realm, 'fist').map((build) => ({
      stances: build.style.stances,
      power: base * (build.balance?.power ?? 1),
    }));
    expect(builds).toContainEqual({
      stances: peng.playerStyleStances,
      power: expect.closeTo(power),
    });
  });

  it('draws the same fighters from the same seed', () => {
    const first = drawn(tournamentEntrants({ tournamentId: ID, seed: 999 }));
    clearTournamentEntrants();
    const second = drawn(tournamentEntrants({ tournamentId: ID, seed: 999 }));

    expect(second).toEqual(first);
  });

  it('draws a different field from a different seed', () => {
    const first = drawn(tournamentEntrants({ tournamentId: ID, seed: 1 }));
    clearTournamentEntrants();
    const second = drawn(tournamentEntrants({ tournamentId: ID, seed: 2 }));

    expect(second).not.toEqual(first);
  });

  it('gives every fighter an id of their own, so health and boosts cannot collide', () => {
    const field = tournamentEntrants({ tournamentId: ID, seed: 4242 });
    expect(new Set(field.map((f) => f.name)).size).toBe(field.length);
  });

  it('returns the same array while the tournament stands, without redrawing', () => {
    const first = tournamentEntrants({ tournamentId: ID, seed: 7 });
    const second = tournamentEntrants({ tournamentId: ID, seed: 7 });

    expect(second).toBe(first);
  });

  it('stands a named participant in the field as herself, exactly once', () => {
    // Drawn fighters are cloned, renamed and given a generic sprite. The cast must not
    // be: Lingxi has to carry her own name and portrait onto the sand, once, whether or
    // not the bracket also names a guaranteed winner.
    const template = tournamentConfig(shenHendaArenaIII.id)!.roster()[0];
    const lingxi: EnemyEntity = {
      ...template,
      name: lingxiGianName,
      displayName: lingxiGianName,
    };

    const field = tournamentEntrants({
      tournamentId: shenHendaArenaIII.id,
      seed: 77,
      characterFighters: [lingxi],
    });

    expect(field.length).toBe(63);
    expect(field.filter((fighter) => fighter === lingxi)).toEqual([lingxi]);
    expect(field.filter((fighter) => fighter.name === lingxiGianName)).toEqual([lingxi]);
  });

  it('filters tournament entrants whose stances do not fill their realm slots', () => {
    const template = tournamentConfig(ID)!.roster()[0];
    const malformed: EnemyEntity = {
      ...template,
      name: 'short-stance-fighter',
      stances: template.stances.map((stance) => ({
        ...stance,
        techniques: stance.techniques.slice(0, -1),
      })),
    };
    const field = tournamentEntrants({
      tournamentId: ID,
      seed: 101,
      characterFighters: [malformed],
    });

    expect(field).not.toContain(malformed);
    expect(
      field.every((fighter) =>
        fighter.stances.every(
          (stance) => stance.techniques.length === getTechniqueSlots(fighter.realm),
        ),
      ),
    ).toBe(true);
  });

  it('keeps the reported bracket seed free of short guidance stances', () => {
    const field = tournamentEntrants({
      tournamentId: 'dong-tiang-liangtiao-2',
      seed: 390213868,
    });

    expect(field).toHaveLength(63);
    expect(
      field.every((fighter) =>
        fighter.stances.every(
          (stance) => stance.techniques.length === getTechniqueSlots(fighter.realm),
        ),
      ),
    ).toBe(true);
  });

  it('finds a fighter by the id their match names them under', () => {
    const field = tournamentEntrants({ tournamentId: ID, seed: 55 });
    const target = field[17];

    expect(entrant(field, target.name)).toBe(target);
    expect(entrant(field, 'nobody')).toBeUndefined();
    // The player's own slot carries no id.
    expect(entrant(field, undefined)).toBeUndefined();
  });

  it('draws nobody for a tournament the game does not declare', () => {
    expect(tournamentEntrants({ tournamentId: 'modded-bracket', seed: 1 })).toEqual([]);
  });
});
