import type { Translatable } from '../../../types/translatable';
import type {
  ManifestationAspect,
  ManifestationQuest,
} from '../../../types/breakthrough';
import type { ManifestationActionContext } from '../actions/actionTypes';
import { pickLine, realmIndex, rollCritical, rollSuccess } from '../actions/shared';
import { locationMap } from '../../locations/locations';
import {
  craftLines,
  gatherLines,
  huntLines,
  travelToGiverLines,
  travelToObjectiveLines,
  travelToTurnInLines,
  turnInLines,
} from './questLines';

export interface QuestPhaseActionResult {
  text: Translatable;
  success: boolean;
  critical: boolean;
  /** Aspect to award on success; undefined for travel phases (no aspect gain). */
  aspect: ManifestationAspect | undefined;
  /** Work phases (gather/craft/hunt/turnIn) are counter-driven; travel phases are not. */
  isWorkPhase: boolean;
}

const locDisplay = (name: string | undefined): Translatable => {
  if (!name) return '';
  return locationMap[name]?.displayName ?? name;
};

/**
 * Produce one diary line for the manifestation's current quest phase, along with
 * its success/aspect bookkeeping. Travel phases narrate the journey and award
 * nothing; work phases roll success and award the quest's aspect.
 */
export const resolveQuestPhaseAction = (
  quest: ManifestationQuest,
  ctx: ManifestationActionContext,
): QuestPhaseActionResult => {
  const here: Translatable = ctx.location.displayName ?? ctx.location.name;
  const ingredient: Translatable = quest.ingredient ?? 'materials';
  const product: Translatable = quest.product ?? 'the piece';
  const beast: Translatable = quest.beast ?? 'the beast';
  const kind = quest.kind ?? 'hunting';

  switch (quest.phase) {
    case 'travelToGiver':
      return {
        text: pickLine(ctx, travelToGiverLines({ location: locDisplay(quest.giverLocationName) })),
        success: false,
        critical: false,
        aspect: undefined,
        isWorkPhase: false,
      };

    case 'travelToObjective': {
      const vars: Record<string, Translatable | number> =
        kind === 'crafting'
          ? { location: locDisplay(quest.targetLocationName), ingredient }
          : { location: locDisplay(quest.targetLocationName), beast };
      return {
        text: pickLine(ctx, travelToObjectiveLines(kind, vars)),
        success: false,
        critical: false,
        aspect: undefined,
        isWorkPhase: false,
      };
    }

    case 'gather': {
      const success = rollSuccess(ctx, 'creativity');
      const critical = success && rollCritical(ctx, 'creativity');
      const source = quest.materialSource ?? 'market';
      return {
        text: pickLine(ctx, gatherLines(source, success, { location: here, ingredient })),
        success,
        critical,
        aspect: 'creativity',
        isWorkPhase: true,
      };
    }

    case 'craft': {
      const success = rollSuccess(ctx, 'creativity', realmIndex(ctx.playerRealm));
      const critical = success && rollCritical(ctx, 'creativity');
      return {
        text: pickLine(ctx, craftLines(success, { product, ingredient })),
        success,
        critical,
        aspect: 'creativity',
        isWorkPhase: true,
      };
    }

    case 'hunt': {
      const success = rollSuccess(ctx, 'agency', realmIndex(ctx.playerRealm));
      const critical = success && rollCritical(ctx, 'agency');
      return {
        text: pickLine(ctx, huntLines(success, { beast, location: here })),
        success,
        critical,
        aspect: 'agency',
        isWorkPhase: true,
      };
    }

    case 'travelToTurnIn': {
      const vars: Record<string, Translatable | number> =
        kind === 'crafting'
          ? { location: locDisplay(quest.giverLocationName), product }
          : { location: locDisplay(quest.giverLocationName), beast };
      return {
        text: pickLine(ctx, travelToTurnInLines(kind, vars)),
        success: false,
        critical: false,
        aspect: undefined,
        isWorkPhase: false,
      };
    }

    case 'turnIn': {
      const aspect: ManifestationAspect = kind === 'crafting' ? 'creativity' : 'agency';
      const critical = rollCritical(ctx, aspect);
      const vars: Record<string, Translatable | number> =
        kind === 'crafting'
          ? { location: here, product }
          : { location: here, beast };
      return {
        text: pickLine(ctx, turnInLines(kind, critical, vars)),
        success: true,
        critical,
        aspect,
        isWorkPhase: true,
      };
    }
  }
};
