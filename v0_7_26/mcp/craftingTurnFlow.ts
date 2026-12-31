import { z } from 'zod';
import { canUseAction } from '../screens/crafting/canUseAction';
import type { RootState } from '../store';
import { craftingConditionToName } from '../types/crafting';
import type { CraftingTechnique } from '../types/craftingTechnique';
import { getActionCost } from '../util/getActionCost';
import { compactCraftState, readActiveCraft } from './craftingState';
import { defineGameFlow } from './gameFlows';
import { mechanics } from './gameMechanics';

const techniqueSchema = z.string().min(1).max(200);
const stopSchema = z
  .object({
    minStability: z.number().nonnegative().optional(),
    minPool: z.number().nonnegative().optional(),
    onChanceFail: z.boolean().optional(),
    onConditionIn: z.enum(Object.keys(craftingConditionToName)).array().max(5).optional(),
    onCraftEnd: z.literal(true).optional(),
  })
  .strict();
const turnSchema = z.union([
  z.object({ technique: techniqueSchema }).strict(),
  z
    .object({
      actions: z
        .array(z.object({ technique: techniqueSchema }).strict())
        .min(1)
        .max(12),
      stopIf: stopSchema.optional(),
    })
    .strict(),
]);

type ActiveCraft = NonNullable<ReturnType<typeof readActiveCraft>>;

function stopReason(craft: ActiveCraft | undefined, guards?: z.infer<typeof stopSchema>) {
  if (!craft || craft.craftComplete) return 'craftEnded';
  if (craft.progressState.stability < (guards?.minStability ?? 0)) return 'minStability';
  if (craft.variables.pool < (guards?.minPool ?? 0)) return 'minPool';
  if (guards?.onConditionIn?.includes(craft.progressState.condition)) return 'condition';
}

function quote(craft: ActiveCraft, technique: CraftingTechnique) {
  const cost = getActionCost(technique, craft.player, craft.recipeStats, craft.progressState);
  return {
    ...cost,
    available:
      !craft.craftComplete &&
      canUseAction(technique, craft.variables, cost.poolCost, craft.progressState.condition),
  };
}

function outcome(before: ActiveCraft, after: ActiveCraft, technique: string) {
  const oldTracking = before.progressState.actionTracking[technique];
  const tracking = after.progressState.actionTracking[technique];
  const attempt =
    tracking && tracking.chanceTrials > (oldTracking?.chanceTrials ?? 0)
      ? tracking.attempts.at(-1)
      : undefined;
  return {
    success: attempt?.success ?? true,
    p: attempt?.p,
    poolChange: after.variables.pool - before.variables.pool,
    stabilityChange: after.progressState.stability - before.progressState.stability,
    pillsUsed: after.consumedPills - before.consumedPills,
  };
}

export function craftingTurnFlow(
  readState: () => RootState,
  wait: CraftingTechnique,
  play: (technique: CraftingTechnique) => void,
) {
  const initial = readActiveCraft(readState());
  if (!initial) return;

  const techniques = [...initial.player.techniques, wait];
  return defineGameFlow(turnSchema, {
    name: 'crafting_turn',
    description:
      'Play one technique or a sequence of up to 12 using normal crafting and auto-use rules. Sequences check stopIf against live state before each turn and stop after a failed roll when onChanceFail is true. Every sequence stops at craft end. A dry run checks technique IDs and the first turn without forecasting later outcomes. Use compact=true for decision state.',
    priority: 0,
    state: {
      craftComplete: initial.craftComplete,
      progressState: initial.progressState,
      stats: initial.player.stats,
    },
    compactState: compactCraftState(initial),
    options: techniques.map((technique) => ({ id: technique.name, ...quote(initial, technique) })),
    optionDetails: (option) => {
      const technique = techniques.find((entry) => entry.name === option.id);
      return technique ? mechanics(technique) : {};
    },
    plan(input) {
      const sequence = 'actions' in input ? input : undefined;
      const names =
        'actions' in input ? input.actions.map(({ technique }) => technique) : [input.technique];
      const first = techniques.find((entry) => entry.name === names[0]);
      if (!first || names.some((name) => !techniques.some((entry) => entry.name === name)))
        throw new Error('Crafting technique unavailable.');

      const firstStop = stopReason(initial, sequence?.stopIf);
      const { available, ...firstCost } = quote(initial, first);
      if (!sequence && (firstStop || !available))
        throw new Error('Technique requirements are not met or the craft has ended.');

      const firstTurn = { technique: first.name, ...firstCost };
      return {
        summary: sequence
          ? {
              actions: sequence.actions,
              firstTurn,
              stopReason: firstStop ?? (available ? undefined : 'requirements'),
            }
          : firstTurn,
        reportsResult: true,
        commit() {
          let current = readActiveCraft(readState());
          let stoppedBy = stopReason(current, sequence?.stopIf);
          const steps: { technique: string; step: number; outcome?: ReturnType<typeof outcome> }[] =
            [];
          for (const name of names) {
            if (!current || stoppedBy) break;
            const technique =
              current.player.techniques.find((entry) => entry.name === name) ??
              (name === wait.name ? wait : undefined);
            if (!technique || !quote(current, technique).available) {
              stoppedBy = 'requirements';
              break;
            }

            play(technique);
            const next = readActiveCraft(readState());
            const resolved = next && outcome(current, next, name);
            steps.push({
              technique: name,
              step: next?.progressState.step ?? current.progressState.step + 1,
              outcome: resolved,
            });
            current = next;
            stoppedBy = stopReason(current, sequence?.stopIf);
            if (!stoppedBy && sequence?.stopIf?.onChanceFail && resolved?.success === false)
              stoppedBy = 'chanceFailed';
          }
          return {
            canContinue: !!current && !current.craftComplete,
            result: {
              ...(sequence
                ? { steps, stopReason: stoppedBy ?? 'sequenceComplete' }
                : { outcome: steps[0]?.outcome }),
              ...(current ? compactCraftState(current) : { craftComplete: true }),
            },
          };
        },
      };
    },
  });
}
