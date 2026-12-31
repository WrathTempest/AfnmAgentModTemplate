import type { BattleFormation, BattleRosterUnit } from '../types/battle';
import { battleSlots, battleSchools, defaultBattleLoadout } from './content';
import type { BattleSchool } from '../types/battleArt';
import { t, tr } from '../util/translation';
import type { Translatable } from '../types/translatable';
import { characterMap } from '../data/characters/characters';

export interface BattleRosterGroup {
  key: string;
  members: BattleRosterUnit[];
  reserves: BattleRosterUnit[];
  deployed: BattleRosterUnit[];
}

/** Discard saved placements whose units are no longer in the preparation roster. */
export function reconcileBattleFormation(
  formation: BattleFormation,
  roster: BattleRosterUnit[],
): BattleFormation {
  const ids = new Set(roster.map((entry) => entry.id));
  const units = formation.units.filter((placement) => ids.has(placement.rosterUnitId));
  return units.length === formation.units.length ? formation : { ...formation, units };
}

/** Group equivalent builds without losing the individual identities used by saves and recovery. */
export function groupBattleRoster(
  roster: BattleRosterUnit[],
  formation: BattleFormation,
): BattleRosterGroup[] {
  const placed = new Set(formation.units.map((unit) => unit.rosterUnitId));
  const groups = new Map<string, BattleRosterGroup>();
  for (const member of roster) {
    const { unit } = member;
    const key = JSON.stringify([
      member.source === 'player' ? member.id : undefined,
      member.source === 'guest' ? unit.name : undefined,
      characterMap[unit.name]?.battleLoadout ? unit.name : undefined,
      unit.primarySchool,
      unit.secondarySchool,
      unit.realm,
      unit.stats,
      battleSlots.map((slot) => unit.arts[slot]?.name ?? null),
      battleSlots.filter((slot) => member.unlockedSlots.includes(slot)),
    ]);
    let group = groups.get(key);
    if (!group) {
      group = { key, members: [], reserves: [], deployed: [] };
      groups.set(key, group);
    }
    group.members.push(member);
    if (placed.has(member.id)) group.deployed.push(member);
    else if (member.availability === 'available') group.reserves.push(member);
  }
  return [...groups.values()];
}

const buildNames: Record<BattleSchool, [Translatable, Translatable]> = {
  fist: [
    tr('Golden Destroyer', undefined, 'battleBuild'),
    tr('Golden Guardian', undefined, 'battleBuild'),
  ],
  celestial: [
    tr('Sun Weaver', undefined, 'battleBuild'),
    tr('Lunar Warden', undefined, 'battleBuild'),
  ],
  cloud: [
    tr('Storm Caller', undefined, 'battleBuild'),
    tr('Frost Binder', undefined, 'battleBuild'),
  ],
  weapon: [
    tr('Sword Shepherd', undefined, 'battleBuild'),
    tr('Puppet Master', undefined, 'battleBuild'),
  ],
  blossom: [
    tr('Lotus Keeper', undefined, 'battleBuild'),
    tr('Fungal Gardener', undefined, 'battleBuild'),
  ],
  enlightenment: [
    tr('Scripture Keeper', undefined, 'battleBuild'),
    tr('Inscription Breaker', undefined, 'battleBuild'),
  ],
  blood: [
    tr('Crimson Striker', undefined, 'battleBuild'),
    tr('Blood Binder', undefined, 'battleBuild'),
  ],
  illusion: [
    tr('Mirror Weaver', undefined, 'battleBuild'),
    tr('Veiled Needle', undefined, 'battleBuild'),
  ],
  fate: [tr('Omen Weaver', undefined, 'battleBuild'), tr('Fate Binder', undefined, 'battleBuild')],
};
const martialBuildNames = new Map(
  battleSchools.flatMap((school) =>
    buildNames[school].map<[string, Translatable]>((name, branch) => [
      defaultBattleLoadout(school, branch).martial.name,
      name,
    ]),
  ),
);

export function battleBuildName(
  entry: Pick<BattleRosterUnit, 'unit'> & Partial<Pick<BattleRosterUnit, 'source'>>,
): string {
  if (entry.source === 'player') return entry.unit.name;
  if (entry.source === 'guest') return t(entry.unit.displayName ?? entry.unit.name);
  const martial = entry.unit.arts.martial;
  const character = characterMap[entry.unit.name];
  if (character?.battleLoadout) return t(character.displayName ?? character.name);
  return t(
    martialBuildNames.get(martial.name) ??
      martial.displayName ??
      tr(martial.name, undefined, 'technique'),
  );
}
