import type {
  BattleResult,
  BattleRosterUnit,
  BattleStatistics,
  BattleUnitResult,
} from '../types/battle';
import type { BattleArt, BattleArtType } from '../types/battleArt';
import type {
  BattleActor,
  BattleCatalogue,
  BattleSnapshot,
  BattleStart,
} from '../types/battleSimulation';
import type { Translatable } from '../types/translatable';
import { emptyStatistics, BATTLE_STEP } from './rules';
import { replayBattle } from './replay';
import { battleBuildName } from './formationRoster';
import { characterMap } from '../data/characters/characters';
import type { BattleTreasureItem } from '../types/item';
import { battleTreasureArt } from './treasures';
import { battleBuffMap } from '../data/battleArts/battleBuffs';
import { tr } from '../util/translation';

export type BattleReportMetric = Exclude<keyof BattleStatistics, 'artUses'>;

export interface BattleReportEntry {
  key: string;
  name: Translatable;
  units: BattleUnitResult[];
  statistics: BattleStatistics;
  art?: BattleArt;
  artName?: string;
  damageRecipients?: number[];
  treasure?: BattleTreasureItem;
  excludedArts?: string[];
  excludedMetrics?: BattleReportMetric[];
}

export interface BattleReportTimeline {
  points: number[];
  samples: BattleUnitResult[][];
  actors: BattleActor[];
  units: BattleUnitResult[];
  snapshot: BattleSnapshot;
}

export interface BattleReportReplay {
  catalogue: BattleCatalogue;
  initial: BattleStart;
}

const buildSlots: BattleArtType[] = ['martial', 'special', 'utility', 'finisher', 'lifesaving'];

export function isBattleReportSummon(unit: BattleUnitResult, actor?: BattleActor): boolean {
  return (
    unit.summoned ??
    (actor ? actor.ownerId !== undefined : unit.side === 'ally' && !unit.rosterUnitId)
  );
}

function reportCharacter(
  unit: BattleUnitResult,
  actor: BattleActor | undefined,
  roster: BattleRosterUnit[],
) {
  const member = roster.find((entry) => entry.id === unit.rosterUnitId);
  return characterMap[member?.sourceId ?? actor?.definition.name ?? ''];
}

export function battleReportUnitName(
  unit: BattleUnitResult,
  actor?: BattleActor,
  roster: BattleRosterUnit[] = [],
): Translatable {
  const character = reportCharacter(unit, actor, roster);
  if (character) return character.displayName ?? character.name;
  const member = roster.find((entry) => entry.id === unit.rosterUnitId);
  if (member) return battleBuildName(member);
  if (actor && unit.rosterUnitId !== undefined) return battleBuildName({ unit: actor.definition });
  return unit.name;
}

export function sumBattleStatistics(stats: BattleStatistics[]): BattleStatistics {
  const sum = emptyStatistics();
  for (const entry of stats) {
    sum.damage += entry.damage;
    sum.damageTaken += entry.damageTaken;
    sum.barrier += entry.barrier;
    sum.healing += entry.healing;
    sum.damageIntercepted += entry.damageIntercepted;
    sum.kills += entry.kills;
    sum.resourcesBuilt += entry.resourcesBuilt;
    sum.resourcesSpent += entry.resourcesSpent;
    sum.finisherQiGenerated += entry.finisherQiGenerated;
    sum.finisherQiReceived += entry.finisherQiReceived;
    for (const [name, uses] of Object.entries(entry.artUses))
      sum.artUses[name] = (sum.artUses[name] ?? 0) + uses;
  }
  return sum;
}

export function groupBattleReportUnits(
  units: BattleUnitResult[],
  actors: BattleActor[],
  roster: BattleRosterUnit[] = [],
): BattleReportEntry[] {
  const byId = new Map(actors.map((actor) => [actor.id, actor]));
  const groups = new Map<string, BattleReportEntry>();
  for (const unit of units) {
    const actor = byId.get(unit.unitId);
    const member = roster.find((entry) => entry.id === unit.rosterUnitId);
    const character = reportCharacter(unit, actor, roster);
    const namedCharacter =
      character !== undefined || member?.source === 'player' || member?.source === 'character';
    const summon = isBattleReportSummon(unit, actor);
    const key = JSON.stringify([
      unit.side,
      actor?.role,
      actor?.school,
      actor?.definition.realm,
      character?.name,
      actor?.definition.primarySchool,
      actor?.definition.secondarySchool,
      actor?.definition.stats,
      summon
        ? (actor?.creation?.name ?? actor?.definition.name ?? unit.name)
        : actor
          ? undefined
          : unit.name,
      buildSlots.map((slot) => actor?.definition.arts[slot]?.name),
      summon,
      namedCharacter ? unit.unitId : undefined,
    ]);
    let group = groups.get(key);
    if (!group) {
      group = {
        key,
        name: battleReportUnitName(unit, actor, roster),
        units: [],
        statistics: emptyStatistics(),
      };
      groups.set(key, group);
    }
    group.units.push(unit);
  }
  return [...groups.values()].map((group) => ({
    ...group,
    statistics: sumBattleStatistics(group.units.map((unit) => unit.statistics)),
  }));
}

export function battleReportArtName(name: string, art?: BattleArt): Translatable {
  if (art) return art.displayName ?? name;
  const activation = /^(.*) Activation$/.exec(name);
  if (!activation) return battleBuffMap[name]?.displayName ?? name;
  const source = activation[1];
  const buff = battleBuffMap[source];
  return tr('{name} Activation', {
    name: buff?.displayName ?? tr(source, undefined, buff ? 'buff' : 'technique'),
  });
}

export function groupBattleReportArts(
  units: BattleUnitResult[],
  arts: Record<string, BattleArt>,
  treasures: Record<string, BattleTreasureItem> = {},
): BattleReportEntry[] {
  const groups = new Map<string, BattleReportEntry>();
  for (const unit of units) {
    for (const [name, statistics] of Object.entries(unit.artStatistics ?? {})) {
      let group = groups.get(name);
      if (!group) {
        const treasure = treasures[name];
        const art = arts[name] ?? (treasure ? battleTreasureArt(treasure) : undefined);
        group = {
          key: name,
          artName: name,
          art,
          treasure,
          name: battleReportArtName(name, art),
          units: [],
          statistics: emptyStatistics(),
        };
        groups.set(name, group);
      }
      group.units.push(unit);
      group.statistics = sumBattleStatistics([group.statistics, statistics]);
    }
  }
  return [...groups.values()];
}

// Incoming damage belongs to the recipient, even when a treasure caused it.
const contributionMetrics: BattleReportMetric[] = [
  'damage',
  'kills',
  'healing',
  'barrier',
  'damageIntercepted',
  'resourcesBuilt',
  'resourcesSpent',
  'finisherQiGenerated',
  'finisherQiReceived',
];

function statisticsWithoutArts(unit: BattleUnitResult, names: string[]): BattleStatistics {
  const statistics = { ...unit.statistics, artUses: { ...unit.statistics.artUses } };
  for (const name of names) {
    const contribution = unit.artStatistics?.[name];
    if (!contribution) continue;
    for (const metric of contributionMetrics)
      statistics[metric] = Math.max(0, statistics[metric] - contribution[metric]);
    delete statistics.artUses[name];
  }
  return statistics;
}

/** Split treasure output out of its triggering units without counting it twice. */
export function groupBattleReportContributors(
  units: BattleUnitResult[],
  actors: BattleActor[],
  roster: BattleRosterUnit[],
  treasures: Record<string, BattleTreasureItem>,
): BattleReportEntry[] {
  const names = Object.keys(treasures);
  const characters = groupBattleReportUnits(units, actors, roster).map((entry) => ({
    ...entry,
    excludedArts: names,
    statistics: sumBattleStatistics(entry.units.map((unit) => statisticsWithoutArts(unit, names))),
  }));
  const items = groupBattleReportArts(units, {}, treasures)
    .filter((entry) => entry.treasure)
    .map((entry) => ({
      ...entry,
      excludedMetrics: ['damageTaken'] satisfies BattleReportMetric[],
      statistics: { ...entry.statistics, damageTaken: 0 },
    }));
  return [...characters, ...items];
}

/** Show attackers' contributions to the selected recipients' incoming damage. */
export function groupBattleReportDamageSources(
  recipients: BattleUnitResult[],
  allUnits: BattleUnitResult[],
  actors: BattleActor[],
  roster: BattleRosterUnit[] = [],
): BattleReportEntry[] {
  const sources = allUnits.map((unit) => ({
    ...unit,
    statistics: {
      ...unit.statistics,
      damageTaken: recipients.reduce(
        (sum, recipient) => sum + (recipient.damageTakenBySource?.[unit.unitId] ?? 0),
        0,
      ),
    },
  }));
  return groupBattleReportUnits(sources, actors, roster).map((entry) => ({
    ...entry,
    damageRecipients: recipients.map((unit) => unit.unitId),
  }));
}

/** Reuse the frozen battle inputs to sample real cumulative values without storing live history. */
export function sampleBattleReport(
  catalogue: BattleCatalogue,
  initial: BattleStart,
  result: BattleResult,
): BattleReportTimeline {
  const simulation = replayBattle(catalogue, initial);
  const points: number[] = [];
  const samples: BattleUnitResult[][] = [];
  const capture = () => {
    points.push(simulation.time);
    samples.push(
      simulation.state.actors.map((actor) => ({
        unitId: actor.id,
        rosterUnitId: actor.rosterUnitId,
        name: actor.definition.displayName ?? actor.definition.name,
        side: actor.side,
        summoned: actor.ownerId !== undefined,
        survived: actor.hp > 0,
        statistics: structuredClone(actor.statistics),
        artStatistics: structuredClone(actor.artStatistics ?? {}),
        damageTakenBySource: structuredClone(actor.damageTakenBySource ?? {}),
      })),
    );
  };
  capture();
  const lastTick = Math.round(result.duration / BATTLE_STEP);
  while (simulation.state.tick < lastTick && !simulation.state.result) {
    const tick = simulation.state.tick;
    simulation.advance(Math.min(30, lastTick - tick) * BATTLE_STEP);
    if (simulation.state.tick === tick) break;
    capture();
  }
  if (!simulation.state.result) simulation.withdraw();
  const sampled = new Map(simulation.state.actors.map((actor) => [actor.id, actor]));
  const units = result.units.map((unit) => ({
    ...unit,
    summoned: isBattleReportSummon(unit, sampled.get(unit.unitId)),
    artStatistics:
      unit.artStatistics ?? structuredClone(sampled.get(unit.unitId)?.artStatistics ?? {}),
    damageTakenBySource:
      unit.damageTakenBySource ??
      structuredClone(sampled.get(unit.unitId)?.damageTakenBySource ?? {}),
  }));
  if (points[points.length - 1] === result.duration) samples[samples.length - 1] = units;
  else {
    points.push(result.duration);
    samples.push(units);
  }
  return { points, samples, units, actors: simulation.state.actors, snapshot: simulation.state };
}

export function battleReportEntryValue(
  sample: BattleUnitResult[],
  entry: BattleReportEntry,
  metric: BattleReportMetric,
): number {
  if (entry.excludedMetrics?.includes(metric)) return 0;
  const ids = new Set(entry.units.map((unit) => unit.unitId));
  if (metric === 'damageTaken' && entry.damageRecipients) {
    const recipients = new Set(entry.damageRecipients);
    return sample.reduce(
      (sum, unit) =>
        !recipients.has(unit.unitId)
          ? sum
          : sum +
            [...ids].reduce(
              (taken, source) => taken + (unit.damageTakenBySource?.[source] ?? 0),
              0,
            ),
      0,
    );
  }
  return sample.reduce((sum, unit) => {
    if (!ids.has(unit.unitId)) return sum;
    return (
      sum +
      (entry.artName
        ? (unit.artStatistics?.[entry.artName]?.[metric] ?? 0)
        : entry.excludedArts
          ? statisticsWithoutArts(unit, entry.excludedArts)[metric]
          : unit.statistics[metric])
    );
  }, 0);
}
