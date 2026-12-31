import type { Character } from '../../types/character';
import type {
  SectAuthoredMember,
  SectCalendarStamp,
  SectCharacterMember,
  SectMemberStatus,
  SectRank,
  SectState,
} from '../../types/sect';
import { evalExp } from '../../util/evalExpNoFloor';
import { characterMap } from '../characters/characters';
import { kuangMinerName } from '../characters/characterNames';
import { INITIAL_SECT_CALENDAR } from './sectPopulation';

export const sectCharacterMemberId = (characterName: string): string =>
  `character:${characterName}`;

/**
 * Resolves the live sect rank of a named or generated speaker. Inactive authored
 * members are deliberately omitted so departed or dead elders cannot affect
 * dialogue conditions.
 */
export const getSectMemberRank = (
  state: Pick<SectState, 'authoredMembers' | 'disciples'> | undefined,
  characterName: string,
): SectRank | undefined => {
  const authoredMember = state?.authoredMembers?.find(
    (member): member is SectCharacterMember =>
      member.memberType === 'character' &&
      member.characterName === characterName,
  );
  if (authoredMember) {
    if (authoredMember.status !== 'active') {
      return undefined;
    }
    return authoredMember.rank ?? characterMap[characterName]?.sectMembership?.rank;
  }

  const generatedPrefix = 'generatedSectDisciple:';
  if (characterName.startsWith(generatedPrefix)) {
    const discipleId = characterName.slice(generatedPrefix.length);
    return state?.disciples?.find((disciple) => disciple.id === discipleId)?.rank;
  }

  // Old saves may not yet have a persisted authored roster. Use the
  // character-owned definition only when it resolves to an active member.
  const membership = characterMap[characterName]?.sectMembership;
  if (membership && (membership.initialStatus ?? 'active') === 'active') {
    return membership.rank;
  }
  return undefined;
};

const getDefinedStatus = (
  character: Character,
  flags: Readonly<Record<string, number>> | undefined,
): SectMemberStatus | undefined => {
  const membership = character.sectMembership;
  if (!membership) {
    return undefined;
  }
  if (flags) {
    const matchedStatus = membership.statusConditions?.find((entry) =>
      evalExp(entry.condition, flags),
    )?.status;
    if (matchedStatus) {
      return matchedStatus;
    }
  }
  if (membership.initialStatus) {
    return membership.initialStatus;
  }
  return membership.statusConditions?.length ? 'active' : undefined;
};

const createCharacterMember = (
  character: Character,
  at: SectCalendarStamp,
  flags: Readonly<Record<string, number>> | undefined,
): SectCharacterMember | undefined => {
  const membership = character.sectMembership;
  if (!membership) {
    return undefined;
  }
  const status = getDefinedStatus(character, flags) ?? 'active';
  return {
    memberType: 'character',
    id: sectCharacterMemberId(character.name),
    characterName: character.name,
    status,
    statusChangedAt: { ...at },
    role: membership.rank === 'elder' ? 'elder' : 'disciple',
    rank: membership.rank,
    rankProgression: membership.rankProgression,
    position: membership.position,
    elderSeat: membership.elderSeat,
    joinedAt: { ...at },
    rankedAt: { ...at },
  };
};

export const createInitialAuthoredSectMembers = (
  at: SectCalendarStamp = INITIAL_SECT_CALENDAR,
  flags?: Readonly<Record<string, number>>,
): SectAuthoredMember[] => [
  {
    memberType: 'player',
    id: 'player',
    status: 'active',
    statusChangedAt: { ...at },
    role: 'disciple',
    joinedAt: { ...at },
  },
  ...Object.values(characterMap).flatMap((character) => {
    const member = createCharacterMember(character, at, flags);
    return member ? [member] : [];
  }),
];

/**
 * Pulls character-owned sect metadata into a persisted roster. Story statuses are
 * only reconciled when flags are supplied, so the month sim cannot undo them.
 */
export const syncAuthoredSectMembers = (
  state: SectState,
  at: SectCalendarStamp,
  flags?: Readonly<Record<string, number>>,
): boolean => {
  let changed = false;
  // Remove the former trader membership from existing saves as well as new rosters.
  const minerId = sectCharacterMemberId(kuangMinerName);
  if (state.authoredMembers?.some((member) => member.id === minerId)) {
    state.authoredMembers = state.authoredMembers.filter((member) => member.id !== minerId);
    state.populationEvents = (state.populationEvents ?? []).filter(
      (event) => event.discipleId !== minerId,
    );
    // Rebuilt array (not in-place) avoids mutating frozen tournament entries.
    const originalTournaments = state.promotionTournaments ?? [];
    const rebuiltTournaments = originalTournaments.map((tournament) => {
      const filteredParticipantIds = tournament.participantIds.filter(
        (id) => id !== minerId,
      );
      const filteredSimulatedIds = tournament.simulatedPromotedMemberIds.filter(
        (id) => id !== minerId,
      );
      const filteredPromotedIds = tournament.promotedMemberIds?.filter(
        (id) => id !== minerId,
      );
      const promotedIdsUnchanged =
        tournament.promotedMemberIds === undefined
          ? filteredPromotedIds === undefined
          : filteredPromotedIds !== undefined &&
            filteredPromotedIds.length === tournament.promotedMemberIds.length;
      if (
        filteredParticipantIds.length === tournament.participantIds.length &&
        filteredSimulatedIds.length === tournament.simulatedPromotedMemberIds.length &&
        promotedIdsUnchanged
      ) {
        return tournament;
      }
      return {
        ...tournament,
        participantIds: filteredParticipantIds,
        simulatedPromotedMemberIds: filteredSimulatedIds,
        ...(filteredPromotedIds !== undefined ? { promotedMemberIds: filteredPromotedIds } : {}),
      };
    });
    if (rebuiltTournaments.some((t, i) => t !== originalTournaments[i])) {
      state.promotionTournaments = rebuiltTournaments;
    }
    changed = true;
  }
  if (!state.authoredMembers) {
    state.authoredMembers = createInitialAuthoredSectMembers(at, flags);
    changed = true;
  } else if (!state.authoredMembers.some((member) => member.memberType === 'player')) {
    state.authoredMembers.unshift({
      memberType: 'player',
      id: 'player',
      status: 'active',
      statusChangedAt: { ...at },
      role: 'disciple',
      joinedAt: { ...at },
    });
    changed = true;
  }

  for (const character of Object.values(characterMap)) {
    const membership = character.sectMembership;
    if (!membership) {
      continue;
    }

    const memberId = sectCharacterMemberId(character.name);
    const existingIndex = state.authoredMembers.findIndex((member) => member.id === memberId);
    if (existingIndex === -1) {
      const member = createCharacterMember(character, at, flags);
      if (member) {
        state.authoredMembers.push(member);
        changed = true;
      }
      continue;
    }

    const existing = state.authoredMembers[existingIndex];
    if (existing.memberType !== 'character') {
      continue;
    }

    const nextRank =
      membership.rankProgression === 'fixed' ? membership.rank : (existing.rank ?? membership.rank);
    const nextRole = nextRank === 'elder' ? 'elder' : 'disciple';
    const definedStatus = flags ? getDefinedStatus(character, flags) : undefined;
    const nextStatus = definedStatus ?? existing.status;
    const metadataChanged =
      existing.characterName !== character.name ||
      existing.rank !== nextRank ||
      existing.rankProgression !== membership.rankProgression ||
      existing.role !== nextRole ||
      existing.position !== membership.position ||
      existing.elderSeat !== membership.elderSeat;
    const statusChanged = existing.status !== nextStatus;
    if (!metadataChanged && !statusChanged) {
      continue;
    }

    state.authoredMembers[existingIndex] = {
      ...existing,
      characterName: character.name,
      rank: nextRank,
      rankProgression: membership.rankProgression,
      role: nextRole,
      position: membership.position,
      elderSeat: membership.elderSeat,
      status: nextStatus,
      statusChangedAt: statusChanged ? { ...at } : existing.statusChangedAt,
    };
    changed = true;
  }

  return changed;
};
