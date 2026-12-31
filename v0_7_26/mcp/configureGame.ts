import uuid from 'v4-uuid';
import type { RootState } from '../store';
import type { GameMcpReply, GameMcpRequest } from '../../shared/gameMcp';
import type { StoredStance, ConditionalCycle } from '../types/entity';
import {
  updateCurrentStyle,
  updateCurrentStoredCraftingLoadout,
  addNewStyle,
  changeStyle,
} from '../store/slices/playerSlice';
import {
  configurationLimits,
  configurationRevision,
  stanceConstraints,
} from './configurationContext';
import { validateCombatConfiguration, type ConfigurationIssue } from './configurationValidation';
import { editableRuleBlocks, reconcileStanceRuleAssignment } from '../util/storedRuleUtils';
import { waitAction } from '../data/crafting/waitAction';
import { craftingTechniqueMap } from '../data/crafting/allActions';

type ConfigurationRequest = Extract<
  GameMcpRequest,
  {
    kind: 'configureStance' | 'configureStyle' | 'switchStyle' | 'configureCraftingLoadout';
  }
>;
type ConfigurationAction =
  | ReturnType<typeof updateCurrentStyle>
  | ReturnType<typeof updateCurrentStoredCraftingLoadout>
  | ReturnType<typeof addNewStyle>
  | ReturnType<typeof changeStyle>;
export interface ConfigurationStore {
  getState: () => RootState;
  dispatch: (action: ConfigurationAction) => unknown;
}
const reply = (value: unknown, isError = false): GameMcpReply => ({
  text: JSON.stringify(value),
  isError,
});

/** Validate everything first, then commit through one existing domain reducer. */
export function configureGame(
  store: ConfigurationStore,
  request: ConfigurationRequest,
): GameMcpReply {
  const state = store.getState();
  const player = state.player.player;
  const limits = configurationLimits(state);
  const kind = request.kind === 'configureCraftingLoadout' ? 'crafting' : 'combat';
  const revision = configurationRevision(state, kind);
  if (!limits.editable)
    return reply(
      {
        error: 'activity_in_progress',
        message: 'Finish the current activity before editing loadouts.',
      },
      true,
    );
  if (request.input.expectedRevision !== revision)
    return reply(
      {
        error: 'stale_revision',
        revision,
        message: `Read ${kind === 'combat' ? 'stances' : 'craftingLoadout'} and validate against the current revision.`,
      },
      true,
    );
  if (request.kind === 'switchStyle') {
    const style =
      player.currentStyle?.id === request.input.styleId
        ? player.currentStyle
        : player.storedStyles?.find((entry) => entry.id === request.input.styleId);
    if (!style) return reply({ error: 'unknown_style', styleId: request.input.styleId }, true);
    if (style.id !== player.currentStyle?.id) store.dispatch(changeStyle(style.id));
    return reply({
      applied: style.id !== player.currentStyle?.id,
      styleId: style.id,
      name: style.name,
      revision: configurationRevision(store.getState(), 'combat'),
    });
  }
  if (request.kind === 'configureCraftingLoadout') {
    const input = request.input;
    const errors: ConfigurationIssue[] = [];
    const known = new Set(
      player.craftingTechniques
        .filter(
          (known) =>
            Object.hasOwn(craftingTechniqueMap, known.technique) &&
            known.technique !== waitAction.name,
        )
        .map((technique) => technique.technique),
    );
    if (input.techniques.length > limits.craftingSlots)
      errors.push({
        path: 'techniques',
        message: `At most ${limits.craftingSlots} slots are available.`,
      });
    input.techniques.forEach((name, index) => {
      if (!known.has(name))
        errors.push({ path: `techniques.${index}`, message: `Technique is not learned: ${name}` });
      if (input.techniques.indexOf(name) !== index)
        errors.push({
          path: `techniques.${index}`,
          message: 'Crafting loadout techniques must be unique.',
        });
    });
    if (errors.length)
      return reply(
        { error: 'validation_failed', totalErrors: errors.length, errors: errors.slice(0, 20) },
        true,
      );
    if (!input.dryRun)
      store.dispatch(
        updateCurrentStoredCraftingLoadout({
          ...player.currentCraftingLoadout,
          id: player.currentCraftingLoadout?.id ?? uuid(),
          name: input.name,
          autoName: false,
          loadout: input.techniques,
        }),
      );
    return reply({
      applied: !input.dryRun,
      revision: configurationRevision(store.getState(), kind),
      name: input.name,
      techniqueCount: input.techniques.length,
    });
  }
  const stances: StoredStance[] =
    request.kind === 'configureStyle'
      ? request.input.stances.map((stance) => ({
          ...stance,
          autoName: false,
          stanceRule: stance.stanceRule ?? undefined,
        }))
      : player.stances.map((stance) => ({ ...stance }));
  const shiftedRuleIndices: number[] = [];
  if (request.kind === 'configureStance') {
    const index = request.input.index ?? stances.length;
    if (index > stances.length)
      return reply(
        {
          error: 'invalid_index',
          message: `Use an existing index or ${stances.length} to append.`,
        },
        true,
      );
    const newRule = request.input.stance.stanceRule ?? undefined;
    if (newRule && newRule.kind !== 'conditional') {
      const availablePositions = stances.filter(
        (stance, i) =>
          i !== index &&
          stance.stanceRule?.kind === newRule.kind &&
          (newRule.kind !== 'conditionalRotation' ||
            (stance.stanceRule.kind === 'conditionalRotation' &&
              stance.stanceRule.cycleId === newRule.cycleId)),
      ).length;
      if (newRule.position > availablePositions)
        return reply(
          {
            error: 'invalid_position',
            message: `Use a position from 0 through ${availablePositions} in this rule group.`,
          },
          true,
        );
    }
    stances[index] = {
      ...request.input.stance,
      autoName: false,
      stanceRule: stances[index]?.stanceRule,
    };
    for (const update of reconcileStanceRuleAssignment(stances, index, newRule)) {
      stances[update.index] = update.stance;
      shiftedRuleIndices.push(update.index);
    }
  }
  const cycles: ConditionalCycle[] =
    request.kind === 'configureStyle'
      ? request.input.cycles
      : (player.currentStyle?.conditionalCycles ?? []);
  // Old saves use legacy condition fields. Validate their equivalent current form without changing them.
  const normalizedStances = stances.map((stance) => ({
    ...stance,
    stanceRule:
      stance.stanceRule?.kind === 'conditional'
        ? { ...stance.stanceRule, ...editableRuleBlocks(stance.stanceRule) }
        : stance.stanceRule,
  }));
  const errors = validateCombatConfiguration(
    normalizedStances,
    cycles.map((cycle) => ({ ...cycle, ...editableRuleBlocks(cycle) })),
    stanceConstraints(state, stances),
  );
  if (errors.length)
    return reply(
      { error: 'validation_failed', totalErrors: errors.length, errors: errors.slice(0, 20) },
      true,
    );
  const name =
    request.kind === 'configureStyle'
      ? request.input.name
      : (player.currentStyle?.name ?? 'Combat Style');
  if (!request.input.dryRun) {
    const style = {
      ...player.currentStyle,
      id:
        request.kind === 'configureStyle' && request.input.createNew
          ? uuid()
          : (player.currentStyle?.id ?? uuid()),
      name,
      autoName: request.kind === 'configureStyle' ? false : (player.currentStyle?.autoName ?? true),
      stances,
      conditionalCycles: cycles,
    };
    store.dispatch(
      request.kind === 'configureStyle' && request.input.createNew
        ? addNewStyle(style)
        : updateCurrentStyle(style),
    );
  }
  return reply({
    applied: !request.input.dryRun,
    revision: configurationRevision(store.getState(), kind),
    name: request.input.dryRun ? name : (store.getState().player.player.currentStyle?.name ?? name),
    styleId: request.input.dryRun
      ? request.kind === 'configureStyle' && request.input.createNew
        ? undefined
        : player.currentStyle?.id
      : (store.getState().player.player.currentStyle?.id ?? undefined),
    stanceCount: stances.length,
    changedIndex:
      request.kind === 'configureStance' ? (request.input.index ?? stances.length - 1) : undefined,
    shiftedRuleIndices,
  });
}
