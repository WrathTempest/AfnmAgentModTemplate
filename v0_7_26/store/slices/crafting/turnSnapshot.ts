import type { CraftingEntity } from '../../../types/entity';
import type {
  ProgressState,
  CraftingEffectTracking,
  CraftingBuffSnapshot,
} from '../../../types/craftingState';

/**
 * Capture a snapshot of cumulative effect tracking and current buff stacks at the
 * end of a crafting step. Appends to progress.stepSnapshots so the crafting results
 * dialog can graph completion/perfection/pool/stability and buff stacks step by step.
 */
export const captureStepSnapshot = (entity: CraftingEntity, progress: ProgressState): void => {
  const effectTracking: Record<string, CraftingEffectTracking> = {};
  for (const [key, value] of Object.entries(progress.effectTracking)) {
    effectTracking[key] = { ...value };
  }

  const buffStacks: Record<string, CraftingBuffSnapshot> = {};
  for (const buff of entity.buffs) {
    const existing = buffStacks[buff.name];
    if (existing) {
      existing.stacks += buff.stacks;
    } else {
      buffStacks[buff.name] = {
        stacks: buff.stacks,
        icon: buff.icon,
        displayName: buff.displayName,
      };
    }
  }

  if (!progress.stepSnapshots) {
    progress.stepSnapshots = [];
  }

  progress.stepSnapshots.push({
    step: progress.stepSnapshots.length + 1,
    effectTracking,
    buffStacks,
  });
};
