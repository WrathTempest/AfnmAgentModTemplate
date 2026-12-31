import type {
  SectCalendarStamp,
  SectPopulationEvent,
  SectPopulationEventKind,
  SectRank,
  SectState,
} from '../types/sect';
import { sectRanks } from '../types/sect';
import { sectPromotionRules } from '../data/sect/sectPromotionSchedule';
import { INITIAL_SECT_CALENDAR } from '../data/sect/sectPopulation';

export type SectHistoryEntryKind =
  SectPopulationEventKind | 'joined' | 'absent' | 'departed' | 'returned';

export interface SectHistoryEntry {
  id: string;
  kind: SectHistoryEntryKind;
  memberId: string;
  memberName: string;
  at: SectCalendarStamp;
  fromRank?: SectRank;
  toRank?: SectRank;
  fromRealm?: SectPopulationEvent['fromRealm'];
  toRealm?: SectPopulationEvent['toRealm'];
  fromRealmProgress?: SectPopulationEvent['fromRealmProgress'];
  toRealmProgress?: SectPopulationEvent['toRealmProgress'];
  deathCause?: SectPopulationEvent['deathCause'];
  presumedDeathRescinded?: boolean;
  breakthroughQuality?: SectPopulationEvent['breakthroughQuality'];
  coreCompressions?: number;
  tournamentPlacement?: number;
}

const stampValue = (stamp: SectCalendarStamp): number =>
  stamp.year * 12 * 31 + (stamp.month - 1) * 31 + stamp.day;

const sameStamp = (left: SectCalendarStamp, right: SectCalendarStamp): boolean =>
  left.year === right.year && left.month === right.month && left.day === right.day;

const fromPopulationEvent = (event: SectPopulationEvent): SectHistoryEntry => ({
  id: event.id,
  kind: event.kind,
  memberId: event.discipleId,
  memberName: event.discipleName,
  at: event.at,
  fromRank: event.fromRank,
  toRank: event.toRank,
  fromRealm: event.fromRealm,
  toRealm: event.toRealm,
  fromRealmProgress: event.fromRealmProgress,
  toRealmProgress: event.toRealmProgress,
  deathCause: event.deathCause,
  presumedDeathRescinded: event.presumedDeathRescinded,
  breakthroughQuality: event.breakthroughQuality,
  coreCompressions: event.coreCompressions,
  tournamentPlacement: event.tournamentPlacement,
});

/**
 * Builds the visible sect chronicle without adding derived UI records to the save. Generated
 * disciples already write exact events during simulation. Authored members instead retain
 * lifecycle timestamps, so their story departure/death and direct promotions
 * are projected here and de-duplicated against tournament promotion events.
 */
export const buildSectHistory = (state: SectState, playerName: string): SectHistoryEntry[] => {
  const entries = (state.populationEvents ?? []).map(fromPopulationEvent);

  for (const member of state.authoredMembers ?? []) {
    const memberName = member.memberType === 'player' ? playerName : member.characterName;
    // Character joinedAt values record roster initialization, not historical recruitment.
    if (member.memberType === 'player')
      entries.push({
        id: `joined-${member.id}-${stampValue(INITIAL_SECT_CALENDAR)}`,
        kind: 'joined',
        memberId: member.id,
        memberName,
        // Older saves may have initialized the registry years into the game.
        at: { ...INITIAL_SECT_CALENDAR },
      });

    if (
      member.status !== 'active' &&
      stampValue(member.statusChangedAt) > stampValue(member.joinedAt)
    ) {
      const kind: SectHistoryEntryKind = member.status === 'dead' ? 'died' : member.status;
      entries.push({
        id: `${member.status}-${member.id}-${stampValue(member.statusChangedAt)}`,
        kind,
        memberId: member.id,
        memberName,
        at: member.statusChangedAt,
      });
    } else if (
      member.status === 'active' &&
      stampValue(member.statusChangedAt) > stampValue(member.joinedAt)
    ) {
      entries.push({
        id: `returned-${member.id}-${stampValue(member.statusChangedAt)}`,
        kind: 'returned',
        memberId: member.id,
        memberName,
        at: member.statusChangedAt,
      });
    }

    if (member.memberType !== 'character' || !member.rankedAt || !member.rank) {
      continue;
    }
    const hasStoredPromotion = entries.some(
      (entry) =>
        entry.kind === 'rankAdvanced' &&
        entry.memberId === member.id &&
        entry.toRank === member.rank &&
        sameStamp(entry.at, member.rankedAt!),
    );
    if (stampValue(member.rankedAt) > stampValue(member.joinedAt) && !hasStoredPromotion) {
      entries.push({
        id: `rankAdvanced-${member.id}-${stampValue(member.rankedAt)}`,
        kind: 'rankAdvanced',
        memberId: member.id,
        memberName,
        at: member.rankedAt,
        toRank: member.rank,
      });
    }
  }

  for (const rank of sectRanks) {
    const promotedAt = state.promotedAt?.[rank];
    if (!promotedAt) {
      continue;
    }
    const rankIndex = sectRanks.indexOf(rank);
    entries.push({
      id: `rankAdvanced-player-${rank}-${stampValue(promotedAt)}`,
      kind: 'rankAdvanced',
      memberId: 'player',
      memberName: playerName,
      at: promotedAt,
      fromRank: rankIndex > 0 ? sectRanks[rankIndex - 1] : undefined,
      toRank: rank,
    });
  }

  for (const entry of entries) {
    if (entry.kind !== 'rankAdvanced' || entry.tournamentPlacement !== undefined) continue;
    const rule = sectPromotionRules.find((candidate) => candidate.to === entry.toRank);
    if (!rule) continue;
    const tournament = state.promotionTournaments?.find(
      (candidate) =>
        candidate.ruleId === rule.id &&
        candidate.resolvedAt &&
        sameStamp(candidate.resolvedAt, entry.at),
    );
    if (entry.memberId === 'player') {
      entry.tournamentPlacement =
        state.promotionPlacements?.[rule.to] ?? tournament?.playerPlacement;
    } else {
      const index = tournament?.promotedMemberIds?.indexOf(entry.memberId) ?? -1;
      if (index >= 0) {
        const playerPlace = tournament?.playerPlacement;
        entry.tournamentPlacement =
          index +
          1 +
          (playerPlace !== undefined && playerPlace >= 1 && playerPlace <= index + 1 ? 1 : 0);
      }
    }
  }

  return entries
    .filter((entry) => stampValue(entry.at) >= stampValue(INITIAL_SECT_CALENDAR))
    .sort((left, right) => {
      const stampOrder = stampValue(right.at) - stampValue(left.at);
      return stampOrder !== 0 ? stampOrder : left.id.localeCompare(right.id);
    });
};
