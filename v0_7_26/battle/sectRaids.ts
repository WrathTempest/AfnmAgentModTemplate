import type {
  BattleEncounter,
  BattleEnemySetup,
  BattleRealmMode,
  BattleRosterUnit,
  BattleUnitDefinition,
  QuestBattleDefinition,
} from '../types/battle';
import type { BattlesState } from '../types/battleSimulation';
import type { Realm } from '../types/realm';
import { shuffleArray } from '../util/shuffleArray';
import { realms } from '../types/realm';
import type { SectState } from '../types/sect';
import { sectRanks } from '../types/sect';
import { getSectBattleRoster } from './sectRoster';
import type { CharactersState } from '../types/reduxState';
import { autoPlaceBattleEnemies, battleSlots } from './content';
import { battleArenas } from './arenas';
import { battleArtMap } from '../data/battleArts/battleArts';
import { battleBuffMap } from '../data/battleArts/battleBuffs';
import { battleTreasureMap } from '../data/items/battleTreasures/battleTreasures';
import { PLAYER_BATTLE_ID } from './playerProgression';
import { beastWaveDefenders } from './beastWaveDefenders';
import { isCharacterInParty } from '../util/isCharacterInParty';

/** Rank determines command eligibility. Nearby named characters join separately. */
export function eligibleSectRaidRoster(
  sect: SectState,
  characters: CharactersState,
  flags: Record<string, number>,
): BattleRosterUnit[] {
  const rank = sect.rank;
  if (!rank) return [];
  const permitted = new Set([
    ...sect.disciples
      .filter(
        (disciple) =>
          sectRanks.indexOf(disciple.rank) <= sectRanks.indexOf(rank),
      )
      .map((disciple) => disciple.id),
    ...sect.authoredMembers
      .filter(
        (member) =>
          member.rank &&
          sectRanks.indexOf(member.rank) <= sectRanks.indexOf(rank),
      )
      .map((member) => member.id),
  ]);
  return getSectBattleRoster(sect, characters, flags).filter((entry) =>
    permitted.has(entry.id) && !entry.id.startsWith('character:'),
  );
}

export const sectRaidLoadoutKey = (entry: BattleRosterUnit): string =>
  battleSlots.map((slot) => entry.unit.arts[slot]?.name ?? '').join('|');

/** Fill each realm before descending, preferring retained units and distinct builds within it. */
export function selectSectRaidReserve(
  candidates: BattleRosterUnit[],
  realm: Realm,
  limit: number,
  existing: BattleRosterUnit[] = [],
  preferredIds: string[] = [],
): BattleRosterUnit[] {
  const reserve: BattleRosterUnit[] = [];
  const selected = new Set(existing.map((entry) => entry.id));
  const builds = new Set(existing.map(sectRaidLoadoutKey));
  const add = (entry: BattleRosterUnit) => {
    if (reserve.length >= limit || selected.has(entry.id)) return;
    reserve.push(entry);
    selected.add(entry.id);
    builds.add(sectRaidLoadoutKey(entry));
  };
  for (const candidateRealm of realms.slice(0, realms.indexOf(realm) + 1).reverse()) {
    const matching = shuffleArray(candidates.filter((entry) => entry.unit.realm === candidateRealm));
    for (const id of preferredIds) {
      const entry = matching.find((candidate) => candidate.id === id);
      if (entry) add(entry);
    }
    for (const entry of matching) {
      if (!builds.has(sectRaidLoadoutKey(entry))) add(entry);
    }
    for (const entry of matching) add(entry);
    if (reserve.length >= limit) break;
  }
  return reserve;
}

export function createSectRaidAssignment(
  raid: QuestBattleDefinition,
  sect: SectState,
  characters: CharactersState,
  flags: Record<string, number>,
  realm: Realm,
  realmMode: BattleRealmMode = raid.realmMode ?? 'true',
  previous?: BattlesState['raid'],
): NonNullable<BattlesState['raid']> {
  if (raid.allies) {
    const groups = raid.allies.map(({ count, pool }, group) => ({
      count,
      group,
      pool: shuffleArray(pool),
    }));
    const availableNames = new Set(
      groups.flatMap(({ pool }) => pool.map((unit) => unit.name)),
    );
    const roster = (previous?.roster ?? [])
      .filter((entry) => availableNames.has(entry.unit.name))
      .slice(0, raid.capacity * 2);
    const selectedNames = new Set(roster.map((entry) => entry.unit.name));
    const selectedIds = new Set(roster.map((entry) => entry.id));
    const choices = [
      ...groups.flatMap(({ count, pool, group }) =>
        pool.slice(0, count).map((unit) => ({ unit, group })),
      ),
      ...Array.from(
        { length: Math.max(...groups.map(({ pool }) => pool.length)) },
        (_, index) =>
          groups.flatMap(({ pool, group }) =>
            pool[index] ? [{ unit: pool[index], group }] : [],
          ),
      ).flat(),
    ];
    for (const { unit, group } of choices) {
      if (roster.length >= raid.capacity * 2) break;
      if (selectedNames.has(unit.name)) continue;
      let index = 0;
      while (selectedIds.has(`event-ally-${group}-${index}`)) index++;
      const id = `event-ally-${group}-${index}`;
      roster.push({
        id,
        source: 'guest',
        sourceId: id,
        unit,
        knownArts: Object.values(unit.arts).flatMap((art) =>
          art ? [art.name] : [],
        ),
        unlockedSlots: battleSlots.filter((slot) => !!unit.arts[slot]),
        availability: 'available',
      });
      selectedNames.add(unit.name);
      selectedIds.add(id);
    }
    return {
      id: raid.id,
      realm,
      realmMode,
      rosterIds: roster.map((unit) => unit.id),
      roster,
    };
  }
  let candidates = eligibleSectRaidRoster(sect, characters, flags);
  const deployment = raid.discipleDeployment;
  let seniorIds = new Set<string>();
  if (deployment) {
    const generatedIds = new Set(sect.disciples.map((disciple) => disciple.id));
    const seniorRealm = realms[realms.indexOf(deployment.realm) + 1];
    const seniors = candidates.filter(
      (entry) => generatedIds.has(entry.id) && entry.unit.realm === seniorRealm,
    );
    const retainedSeniors = seniors.filter((entry) => previous?.rosterIds.includes(entry.id));
    seniorIds = new Set(
      [
        ...retainedSeniors,
        ...shuffleArray(seniors.filter((entry) => !previous?.rosterIds.includes(entry.id))),
      ]
        .slice(0, deployment.higherRealmLimit ?? 0)
        .map((entry) => entry.id),
    );
    candidates = candidates.filter(
      (entry) =>
        generatedIds.has(entry.id) &&
        (realms.indexOf(entry.unit.realm) <= realms.indexOf(deployment.realm) ||
          seniorIds.has(entry.id)),
    );
  }
  if (realmMode === 'fixed') {
    const generatedIds = new Set(sect.disciples.map((disciple) => disciple.id));
    candidates = candidates.filter((entry) => generatedIds.has(entry.id));
  }
  const training = raid.id === 'training';
  if (training) {
    const outerIds = new Set([
      ...sect.disciples
        .filter((disciple) => disciple.rank === 'outerDisciple')
        .map((disciple) => disciple.id),
      ...sect.authoredMembers
        .filter((member) => member.rank === 'outerDisciple')
        .map((member) => member.id),
    ]);
    candidates = candidates.filter((entry) => outerIds.has(entry.id));
  }
  // The player is another available choice, so reserve one place in the total for them.
  const limit = raid.capacity * 2 - 1;
  // Reserve the explicitly permitted seniors, then fill from the requested realm downward.
  const retained = candidates.filter((entry) => seniorIds.has(entry.id)).slice(0, limit);
  const reserve = [
    ...retained,
    ...selectSectRaidReserve(
      candidates.filter((entry) => !seniorIds.has(entry.id)),
      deployment?.realm ?? realm,
      limit - retained.length,
      retained,
      previous?.rosterIds,
    ),
  ];
  return {
    id: raid.id,
    realm,
    realmMode,
    rosterIds: reserve.map((entry) => entry.id),
    ...(deployment ? { definition: raid } : {}),
  };
}

/** Mission settings are authored, rather than selected through the battle sandbox controls. */
export function sectRaidContent(
  raid: QuestBattleDefinition,
  realm: Realm,
  rosterSize?: number,
  realmMode: BattleRealmMode = raid.realmMode ?? 'true',
) {
  const training = raid.id === 'training';
  const battlefield = {
    width: 26,
    depth: 10,
    deploymentArea: { x: 1, y: 1, width: 8, depth: 8 },
    enemyEntry: raid.enemyEntry,
  };
  const definitions = [
    ...raid.enemies,
    ...(raid.waves?.flatMap((wave) => wave.units) ?? []),
  ].map((entry) => ('unit' in entry ? entry.unit : entry));
  const enemies = Object.fromEntries(
    definitions.map((unit) => [unit.name, unit]),
  );
  const placeEnemies = (
    entries: (BattleUnitDefinition | BattleEnemySetup)[],
    entryOffset = 0,
  ) =>
    autoPlaceBattleEnemies(
      battlefield,
      enemies,
      entries.map((entry) =>
        'unit' in entry
          ? { unit: entry.unit.name, position: entry.position }
          : entry.name,
      ),
      entryOffset,
    );
  const encounter: BattleEncounter = {
    ...battlefield,
    name: `sectRaid:${raid.id}`,
    displayName: raid.title,
    description: raid.description,
    sectRaid: { id: raid.id, realm, realmMode },
    background: battleArenas[raid.arena].image,
    location: raid.location,
    arena: raid.arena,
    music: raid.music,
    capacity: training || raid.discipleDeployment
      ? Math.min(raid.capacity, rosterSize ?? raid.capacity)
      : raid.capacity,
    enemies: placeEnemies(raid.enemies),
    waves: raid.waves?.map((wave, index) => ({
      ...wave,
      units: placeEnemies(wave.units, raid.enemies.length + index),
    })),
    requirements: raid.requirements,
    treasures: raid.treasures,
    rewards: raid.rewards,
  };
  return {
    catalogue: {
      arts: {
        ...battleArtMap,
        ...Object.fromEntries(
          definitions.flatMap((unit) =>
            Object.values(unit.arts).flatMap((art) =>
              art ? [[art.name, art]] : [],
            ),
          ),
        ),
      },
      buffs: battleBuffMap,
      treasures: battleTreasureMap,
      enemies,
    },
    encounters: [encounter],
  };
}

export function assignedSectRaidRoster(
  roster: BattleRosterUnit[],
  raid: BattlesState['raid'],
  characters?: CharactersState,
): BattleRosterUnit[] {
  if (!raid) return [];
  const deployment = raid.definition?.discipleDeployment;
  if (deployment) {
    roster = roster.filter(
      (entry) =>
        entry.id === PLAYER_BATTLE_ID ||
        (entry.source === 'character'
            ? (characters && isCharacterInParty(entry.sourceId, characters)) ||
              realms.indexOf(entry.unit.realm) <= realms.indexOf(deployment.realm)
          : raid.rosterIds.includes(entry.id)),
    );
  }
  if (raid.roster) {
    if (raid.id === 'training') {
      return [
        ...roster.filter((entry) => entry.id === PLAYER_BATTLE_ID),
        ...raid.roster,
      ];
    }
    if (!raid.id.startsWith('beastWave:')) return raid.roster;
    const definitions = new Map(
      beastWaveDefenders(raid.realm).flatMap(({ pool }) =>
        pool.map<[string, BattleUnitDefinition]>((unit) => [unit.name, unit]),
      ),
    );
    // Keep the saved draw and placements, but apply current labels and legal arts.
    const defenders = raid.roster
      .filter((entry) => entry.id !== PLAYER_BATTLE_ID)
      .map((entry) => {
        const unit = definitions.get(entry.unit.name);
        if (!unit || entry.source !== 'guest') return entry;
        return {
          ...entry,
          unit,
          knownArts: Object.values(unit.arts).map((art) => art.name),
          unlockedSlots: battleSlots.filter((slot) => !!unit.arts[slot]),
        };
      });
    // Personal allies use their current realm and arts, rather than the guest draw.
    return [
      ...roster.filter((entry) => entry.id === PLAYER_BATTLE_ID || entry.source === 'character'),
      ...defenders,
    ];
  }
  return [...new Map(roster.map((entry) => [entry.id, entry])).values()]
    .filter(
      (entry) =>
        entry.id === PLAYER_BATTLE_ID || entry.source === 'character' || raid.rosterIds.includes(entry.id),
    )
    .map((entry) =>
      raid.realmMode === 'fixed' && entry.id !== PLAYER_BATTLE_ID && entry.source !== 'character'
        ? { ...entry, unit: { ...entry.unit, realm: raid.realm } }
        : entry,
    );
}
