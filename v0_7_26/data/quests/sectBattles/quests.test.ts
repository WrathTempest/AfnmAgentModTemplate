import { describe, expect, it } from 'vitest';
import type { BattleStep } from '../../../types/event';
import type { BattleRosterUnit } from '../../../types/battle';
import type { CharactersState } from '../../../types/reduxState';
import type { SectState } from '../../../types/sect';
import { sectBattleMissionQuests } from './quests';
import { findQuestBattle, sectBattleMissionOffers } from '../sectBattleQuests';
import { sectBattleRealms } from '../../battles/sectBattleMonsters';
import { locationMap } from '../../locations/locations';
import { forEachEventStep } from '../../../util/forEachEventStep';
import { createInitialSectPopulation } from '../../sect/sectPopulation';
import {
  createSectRaidAssignment,
  assignedSectRaidRoster,
  sectRaidContent,
} from '../../../battle/sectRaids';
import { getSectBattleRoster } from '../../../battle/sectRoster';
import { battleInstructionComplete } from '../../../battle/progressionFlags';
import { realms, type Realm } from '../../../types/realm';
import { treasureSlips } from '../../items/tokens/treasureSlips';

const missions = sectBattleMissionQuests.map((quest) => {
  const objective = quest.steps.find((step) => step.kind === 'event');
  if (!objective || objective.kind !== 'event') throw new Error('Missing battle objective');
  const battles: BattleStep[] = [];
  forEachEventStep(objective.event.steps, (step) => {
    if (step.kind === 'battle') battles.push(step);
  });
  if (battles.length !== 1) throw new Error('Expected one authored battle per mission');
  const battle = battles[0];
  const definition = findQuestBattle(battle.encounter, battle.realm);
  if (!definition) throw new Error('Missing registered battle');
  return { quest, objective, battle, definition };
});

describe('vault battle catalogue', () => {
  it.each(sectBattleRealms)('offers five different destinations and fights at %s', (realm) => {
    const entries = missions.filter(({ quest }) => quest.missionOffer?.realm === realm);
    expect(entries).toHaveLength(5);
    expect(new Set(entries.map(({ objective }) => objective.event.location)).size).toBe(5);
    expect(new Set(entries.map(({ battle }) => battle.encounter)).size).toBe(5);
    expect(
      sectBattleMissionOffers(realm, { [battleInstructionComplete]: 1, sectRank: 2 }),
    ).toHaveLength(5);
  });

  it('starts at Meridian Opening and requires inner disciple rank', () => {
    expect(missions).toHaveLength(25);
    for (const realm of ['mundane', 'bodyForging'] as const) {
      expect(
        sectBattleMissionOffers(realm, { [battleInstructionComplete]: 1, sectRank: 2 }),
      ).toEqual([]);
    }
    expect(
      sectBattleMissionOffers('meridianOpening', {
        [battleInstructionComplete]: 1,
        sectRank: 0,
      }),
    ).toEqual([]);
  });

  it.each(missions)(
    'routes $quest.displayName to an existing location',
    ({ objective, battle }) => {
      expect(locationMap[objective.event.location]).toBeDefined();
      expect(objective.locations).toEqual([objective.event.location]);
      expect(battle.setup?.location).toBe(objective.event.location);
      expect(battle.setup?.arena).toBe(locationMap[objective.event.location].battleArena);
    },
  );

  it.each(missions)(
    'quotes the vault favour and slip for $quest.displayName without extra cash or battle loot',
    ({ quest, definition }) => {
      const favourByRealm: Partial<Record<Realm, number>> = {
        meridianOpening: 3480,
        qiCondensation: 6480,
        coreFormation: 10680,
        pillarCreation: 16080,
        lifeFlourishing: 22680,
      };
      const realm = quest.missionOffer?.realm;
      if (!realm) throw new Error('Missing mission realm');
      const favour = favourByRealm[realm];
      expect(favour).toBeDefined();
      expect(quest.rewards).toHaveLength(2);
      expect(quest.rewards).toContainEqual({ kind: 'favour', amount: favour });
      expect(quest.rewards).toContainEqual({
        kind: 'item',
        item: { name: treasureSlips[realm].name },
        amount: 1,
      });
      expect(definition.rewards?.victory).toEqual({ items: [], money: 0, favour });
    },
  );

  it('uses globally unique encounter identities and distinct enemy layouts', () => {
    expect(new Set(missions.map(({ battle }) => battle.encounter)).size).toBe(25);
    const layouts = missions.map(({ definition }) =>
      JSON.stringify({
        enemies: definition.enemies,
        waves: definition.waves,
      }),
    );
    expect(new Set(layouts).size).toBe(25);
  });
});

const characters: CharactersState = {
  characterData: {},
  characterNotifications: [],
  globalEncounterCooldown: 0,
};
const sect: SectState = {
  rank: 'coreDisciple',
  disciples: createInitialSectPopulation()
    .slice(0, 14)
    .map((disciple, index) => ({
      ...disciple,
      id: `mission-test-${index}`,
      rank: 'coreDisciple',
      realm: index < 6 ? 'coreFormation' : index < 11 ? 'pillarCreation' : 'lifeFlourishing',
    })),
  authoredMembers: [],
  nextDiscipleSequence: 14,
  populationEvents: [],
};

describe('upper-realm mission deployments', () => {
  it.each(missions.filter(({ definition }) => definition.discipleDeployment))(
    'keeps the actual lower-realm disciples in $quest.displayName',
    ({ definition }) => {
      const policy = definition.discipleDeployment;
      if (!policy || !definition.realm) throw new Error('Missing deployment policy');
      expect(definition.realmMode).toBe('true');
      const assignment = createSectRaidAssignment(
        definition,
        sect,
        characters,
        {},
        definition.realm,
      );
      const roster = assignedSectRaidRoster(getSectBattleRoster(sect, characters, {}), assignment);
      expect(roster.length).toBeGreaterThan(0);
      const original = new Map(sect.disciples.map((disciple) => [disciple.id, disciple.realm]));
      for (const entry of roster) {
        expect(entry.unit.realm).toBe(original.get(entry.id));
        expect(entry.unit.realm).not.toBe('lifeFlourishing');
      }
      const seniors = roster.filter(
        (entry) => realms.indexOf(entry.unit.realm) > realms.indexOf(policy.realm),
      );
      expect(seniors.length).toBeLessThanOrEqual(policy.higherRealmLimit ?? 0);
      const player: BattleRosterUnit = {
        ...roster[0],
        id: 'player',
        source: 'player',
        unit: { ...roster[0].unit, realm: definition.realm },
      };
      const elder: BattleRosterUnit = {
        ...player,
        id: 'character:elder',
        source: 'character',
        unit: { ...player.unit, realm: 'lifeFlourishing' },
      };
      const party = assignedSectRaidRoster([...roster, player, elder], assignment);
      expect(party).toContain(player);
      expect(party).not.toContain(elder);
      expect(sectRaidContent(definition, definition.realm, 3).encounters[0].capacity).toBe(3);
      const refreshed = createSectRaidAssignment(
        definition,
        sect,
        characters,
        {},
        definition.realm,
        'true',
        assignment,
      );
      expect(refreshed.rosterIds).toEqual(assignment.rosterIds);
    },
  );
});
