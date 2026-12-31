import type {
  ManifestationQuest,
  ManifestationQuestPhase,
} from '../../../types/breakthrough';

/**
 * Number of counted daily diary entries each work phase takes before it
 * advances. Kept small so a full quest reads as a few-month arc, not a slog.
 */
export const WORK_PHASE_ACTIONS: Record<'gather' | 'craft' | 'hunt' | 'turnIn', number> = {
  gather: 2,
  craft: 1,
  hunt: 2,
  turnIn: 1,
};

/** Travel phases are resolved by the monthly hop logic, not counted entries. */
export const isTravelPhase = (phase: ManifestationQuestPhase): boolean =>
  phase === 'travelToGiver' ||
  phase === 'travelToObjective' ||
  phase === 'travelToTurnIn';

/**
 * The map location the manifestation should be heading toward (or working at)
 * for the quest's current phase. Undefined only when a target was never
 * resolved (caller should abandon the quest).
 */
export const phaseTargetLocation = (quest: ManifestationQuest): string | undefined => {
  switch (quest.phase) {
    case 'travelToGiver':
    case 'travelToTurnIn':
    case 'turnIn':
      return quest.giverLocationName;
    case 'travelToObjective':
    case 'gather':
    case 'craft':
    case 'hunt':
      return quest.targetLocationName;
  }
};

/**
 * Pure travel-arrival reconcile. When the manifestation has reached the target
 * of a travel-to-objective or travel-to-turn-in phase, return the next phase
 * object; otherwise return the same reference (callers compare by identity to
 * decide whether to dispatch). Picking up a quest on arrival at the giver is
 * handled separately by the tick because it needs game data and RNG.
 */
export const reconcileQuestPhase = (
  quest: ManifestationQuest,
  locationName: string,
): ManifestationQuest => {
  if (quest.phase === 'travelToObjective' && locationName === quest.targetLocationName) {
    const work = quest.kind === 'crafting' ? 'gather' : 'hunt';
    return { ...quest, phase: work, phaseActionsRemaining: WORK_PHASE_ACTIONS[work] };
  }
  if (quest.phase === 'travelToTurnIn' && locationName === quest.giverLocationName) {
    return { ...quest, phase: 'turnIn', phaseActionsRemaining: WORK_PHASE_ACTIONS.turnIn };
  }
  return quest;
};

/**
 * Advance a completed work phase to the next phase. Returns undefined when the
 * quest is finished (after a completed turn-in), signalling the caller to clear
 * the active quest.
 */
export const advanceWorkPhase = (
  quest: ManifestationQuest,
): ManifestationQuest | undefined => {
  switch (quest.phase) {
    case 'gather':
      return { ...quest, phase: 'craft', phaseActionsRemaining: WORK_PHASE_ACTIONS.craft };
    case 'craft':
    case 'hunt':
      return { ...quest, phase: 'travelToTurnIn', phaseActionsRemaining: undefined };
    case 'turnIn':
      return undefined;
    default:
      return quest;
  }
};
