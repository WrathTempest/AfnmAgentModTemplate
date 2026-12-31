import { cloneDeep } from 'lodash';
import {
  applyTournamentGuidanceBuild,
  fighterSchool,
  GuidanceStyleDraw,
} from '../data/guidance/guidanceLibrary';
import Prando from 'prando';
import { characterMap } from '../data/characters/characters';
import { sectDiscipleVisuals } from '../data/sect/sectDiscipleVisuals';
import {
  getSectPromotionRuleByTournamentId,
  type SectPromotionRule,
} from '../data/sect/sectPromotionSchedule';
import type { TournamentConfig } from '../types/event';
import type { EnemyEntity } from '../types/entity';
import type { SectDisciple, SectPromotionTournament } from '../types/sect';
import type { RootState } from '../store';
import { realms } from '../types/realm';
import { evalExp } from './evalExpNoFloor';
import { getCharacterStats } from './getCharacterStats';
import { shenHendaArenaI } from '../data/tournament/configs/shenHendaArenaI';
import { shenHendaArenaII } from '../data/tournament/configs/shenHendaArenaII';
import { shenHendaArenaIII } from '../data/tournament/configs/shenHendaArenaIII';
import { shenHendaArenaIV } from '../data/tournament/configs/shenHendaArenaIV';
import type { TournamentRound } from '../types/tournament';
import {
  assignThirdPlace,
  getTournamentFinalStandings,
} from '../data/tournament/tournamentStanding';
import { hasValidTournamentStanceLengths } from '../data/tournament/tournamentEntrants';

export const getPlayedSectPromotionResult = (
  tournament: SectPromotionTournament,
  rule: SectPromotionRule,
  rounds: TournamentRound[] | undefined,
  thirdPlaceRound?: TournamentRound,
): { placement: number; promotedMemberIds: string[] } | undefined => {
  if (tournament.resolvedAt || !tournament.startedAt || tournament.ruleId !== rule.id)
    return undefined;
  const completedThirdPlaceRound =
    rule.maximumPromotions === 3 && !thirdPlaceRound?.matches[0]?.victor
      ? assignThirdPlace(rounds ?? [], tournament.seed)
      : thirdPlaceRound;
  const standings = getTournamentFinalStandings(rounds, completedThirdPlaceRound);
  const expected = new Set(['player', ...tournament.participantIds]);
  if (
    standings.length !== expected.size ||
    new Set(standings).size !== expected.size ||
    standings.some((id) => !expected.has(id))
  )
    return undefined;
  return {
    placement: standings.indexOf('player') + 1,
    promotedMemberIds: standings.slice(0, rule.maximumPromotions).filter((id) => id !== 'player'),
  };
};

export const getSectPromotionTournament = (
  state: RootState['sect'],
  tournamentId: string,
  year: number,
): SectPromotionTournament | undefined => {
  const rule = getSectPromotionRuleByTournamentId(tournamentId);
  return rule
    ? state.promotionTournaments?.find(
        (tournament) => tournament.ruleId === rule.id && tournament.year === year,
      )
    : undefined;
};

const createGeneratedTournamentFighter = (
  disciple: SectDisciple,
  templates: readonly EnemyEntity[],
  tournament: SectPromotionTournament,
  guidanceDraw: GuidanceStyleDraw,
): EnemyEntity | undefined => {
  const matchingTemplates = templates.filter(
    (template) => fighterSchool(template) === disciple.school,
  );
  const choices = matchingTemplates.length > 0 ? matchingTemplates : templates;
  if (choices.length === 0) {
    return undefined;
  }
  const rng = new Prando(`${tournament.seed}:${disciple.id}:template`);
  const template = {
    ...choices[rng.nextInt(0, choices.length - 1)],
    realm: disciple.realm,
    realmProgress: disciple.realmProgress,
  };
  const build = guidanceDraw.pick(disciple.realm, disciple.school);
  const guided = applyTournamentGuidanceBuild(template, build);
  if (!guided) return undefined;
  const fighter = cloneDeep(guided);
  const visuals = sectDiscipleVisuals[disciple.visualId];

  return {
    ...fighter,
    name: disciple.id,
    displayName: `${disciple.surname} ${disciple.forename}`,
    image: visuals.image,
    aggressiveImage: { image: visuals.aggressiveImage },
    offensiveImage: { image: visuals.aggressiveImage },
    hitImage: { image: visuals.hitImage },
    drops: [],
  };
};

/** The round in which entrants at two bracket positions can first meet. */
const meetingRound = (firstSlot: number, secondSlot: number): number => {
  const sharedBracketPath = firstSlot ^ secondSlot;
  return sharedBracketPath === 0 ? 0 : Math.floor(Math.log2(sharedBracketPath)) + 1;
};

export const createSectPromotionTournamentFighters = (
  state: RootState,
  config: TournamentConfig,
  tournament: SectPromotionTournament,
  flags: Record<string, number>,
): EnemyEntity[] => {
  const rule: SectPromotionRule | undefined = getSectPromotionRuleByTournamentId(config.id);
  if (!rule || tournament.ruleId !== rule.id) {
    return [];
  }
  const npcSlots = Math.max(1, rule.entrantCount - 1);
  const fighters: EnemyEntity[] = [];
  const authoredCharacterIds = new Set<string>();
  const guidanceDraw = new GuidanceStyleDraw(`${tournament.seed}:sect`);

  for (const memberId of tournament.participantIds.slice(0, npcSlots)) {
    const disciple = state.sect.disciples.find((entry) => entry.id === memberId);
    if (disciple?.rank === rule.from) {
      const templates =
        [shenHendaArenaI, shenHendaArenaII, shenHendaArenaIII, shenHendaArenaIV]
          .find((entry) => entry.realm === disciple.realm)
          ?.roster() ?? config.roster();
      const fighter = createGeneratedTournamentFighter(
        disciple,
        templates,
        tournament,
        guidanceDraw,
      );
      if (fighter && hasValidTournamentStanceLengths(fighter)) {
        fighters.push(fighter);
      }
      continue;
    }

    const member = state.sect.authoredMembers.find(
      (entry) => entry.memberType === 'character' && entry.id === memberId,
    );
    if (
      !member ||
      member.memberType !== 'character' ||
      member.rank !== rule.from ||
      member.status !== 'active'
    ) {
      continue;
    }
    const character = characterMap[member.characterName];
    if (!character || character.definitions.length === 0) {
      continue;
    }
    const fighter = getCharacterStats(character, state.characters, flags);
    const definition =
      character.definitions[state.characters.characterData[character.name]?.defIndex ?? 0];
    const craft =
      definition.kind === 'enemy'
        ? undefined
        : definition.craftingInteraction?.find((entry) => evalExp(entry.condition, flags));
    const entrant: EnemyEntity = {
      ...fighter,
      name: member.id,
      drops: [],
      // Commission crafters use the recipe power scale for up to one extra star.
      craftingTraining: craft
        ? 1 + Math.min(1, evalExp(craft.craftingPower, flags) / 7.5)
        : fighter.craftingTraining,
    };
    if (!hasValidTournamentStanceLengths(entrant)) continue;
    fighters.push(entrant);
    authoredCharacterIds.add(member.id);
  }

  // Shuffle once from the saved card seed, then put authored characters in the
  // far half of the bracket so the player is more likely to meet them later.
  const rng = new Prando(`${tournament.seed}:draw`);
  for (let index = fighters.length - 1; index > 0; index -= 1) {
    const other = rng.nextInt(0, index);
    [fighters[index], fighters[other]] = [fighters[other], fighters[index]];
  }

  const authoredCharacters = fighters.filter((fighter) => authoredCharacterIds.has(fighter.name));
  const shuffledDisciples = fighters.filter((fighter) => !authoredCharacterIds.has(fighter.name));
  const bracketSize = 2 ** Math.ceil(Math.log2(fighters.length + 1));
  const firstOppositeHalfSlot = Math.max(0, bracketSize / 2 - 1);
  const lastSlot = fighters.length - 1;
  const authoredCharacterSlots = new Map<number, EnemyEntity>();
  const oppositeHalfCapacity = Math.max(0, fighters.length - firstOppositeHalfSlot);
  const oppositeHalfCharacters = authoredCharacters.slice(0, oppositeHalfCapacity);
  oppositeHalfCharacters.forEach((character, index) => {
    const slot =
      oppositeHalfCharacters.length === 1
        ? lastSlot
        : firstOppositeHalfSlot +
          Math.round(
            (index * (lastSlot - firstOppositeHalfSlot)) / (oppositeHalfCharacters.length - 1),
          );
    authoredCharacterSlots.set(slot, character);
  });
  let nextOpenSlot = 0;
  authoredCharacters.slice(oppositeHalfCharacters.length).forEach((character) => {
    while (authoredCharacterSlots.has(nextOpenSlot)) nextOpenSlot += 1;
    authoredCharacterSlots.set(nextOpenSlot, character);
  });

  const field: EnemyEntity[] = [];
  const openSlots = Array.from({ length: fighters.length }, (_, index) => index).filter(
    (slot) => !authoredCharacterSlots.has(slot),
  );
  const namedBracketSlots = [...authoredCharacterSlots.keys()].map((slot) => slot + 1);
  const earliestNamedMeetingRound = (bracketSlot: number): number =>
    namedBracketSlots.length > 0
      ? Math.min(...namedBracketSlots.map((namedSlot) => meetingRound(bracketSlot, namedSlot)))
      : Number.POSITIVE_INFINITY;
  const slotSeedPriorityEntries: [
    number,
    { playerMeetingRound: number; namedMeetingRound: number },
  ][] = openSlots.map((slot) => {
    const bracketSlot = slot + 1;
    return [
      slot,
      {
        playerMeetingRound: meetingRound(0, bracketSlot),
        namedMeetingRound: earliestNamedMeetingRound(bracketSlot),
      },
    ];
  });
  const slotSeedPriority = new Map(slotSeedPriorityEntries);
  // Higher realms get the latest possible meeting with the player. When that ties,
  // prefer a slot that can meet a named participant earlier.
  const bracketSlotsBySeedPriority = openSlots.sort((left, right) => {
    const leftPriority = slotSeedPriority.get(left);
    const rightPriority = slotSeedPriority.get(right);
    if (!leftPriority || !rightPriority) throw new Error('Missing sect tournament slot priority');
    return (
      rightPriority.playerMeetingRound - leftPriority.playerMeetingRound ||
      leftPriority.namedMeetingRound - rightPriority.namedMeetingRound ||
      left - right
    );
  });
  const seededDisciples = [...shuffledDisciples].sort(
    (left, right) => realms.indexOf(right.realm) - realms.indexOf(left.realm),
  );
  const discipleBySlot = new Map<number, EnemyEntity>();
  bracketSlotsBySeedPriority.forEach((slot, index) => {
    const disciple = seededDisciples[index];
    if (disciple) discipleBySlot.set(slot, disciple);
  });
  for (let slot = 0; slot < fighters.length; slot += 1) {
    const authoredCharacter = authoredCharacterSlots.get(slot);
    if (authoredCharacter) {
      field.push(authoredCharacter);
      continue;
    }
    const disciple = discipleBySlot.get(slot);
    if (!disciple) throw new Error('Missing generated sect tournament entrant');
    field.push(disciple);
  }
  return field;
};
