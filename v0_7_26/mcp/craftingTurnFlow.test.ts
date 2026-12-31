import { configureStore } from '@reduxjs/toolkit';
import { afterEach, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { gameFlowQuerySchema, gameQuerySchema } from '../../shared/gameMcp';
import { neutralCondition } from '../data/crafting/conditions';
import { waitAction } from '../data/crafting/waitAction';
import { buildTournamentCraftRecipe } from '../data/tournament/tournamentCraftRecipe';
import { rootReducer } from '../store';
import {
  executeTechnique,
  initCrafting,
  setCraftingProgress,
} from '../store/slices/crafting/craftingSlice';
import { createPlayerCraftingEntity } from '../util/createPlayerCraftingEntity';
import { craftingTurnFlow } from './craftingTurnFlow';
import { listGameFlows, registerGameFlow, runGameFlow } from './gameFlows';
import { readGameState } from './readGameState';

const riskyAction = { ...waitAction, name: 'Risky action', successChance: 0 };
const cooldownAction = { ...waitAction, name: 'Cooldown action', cooldown: 2 };
let dispose: (() => void) | undefined;
let now = Date.now();
afterEach(() => {
  dispose?.();
  vi.restoreAllMocks();
});

function setup(stability = 80) {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefault) => getDefault({ serializableCheck: false, immutableCheck: false }),
  });
  const state = store.getState();
  const player = createPlayerCraftingEntity(state.player.player, state.breakthrough);
  player.techniques = [riskyAction, cooldownAction];
  const recipe = buildTournamentCraftRecipe('damage', 'formless', 'mundane', 1, 4);
  store.dispatch(
    initCrafting({
      player,
      recipe,
      gameFlags: {},
      recipeStatsOverride: { stability, conditionType: neutralCondition },
    }),
  );
  dispose = registerGameFlow(() =>
    craftingTurnFlow(store.getState, waitAction, (technique) =>
      store.dispatch(executeTechnique(technique)),
    ),
  );
  const list = JSON.parse(listGameFlows(gameFlowQuerySchema.parse({})).text);
  const id = z.string().parse(list.data['0'].id);
  const inspect = (compact: boolean) =>
    JSON.parse(listGameFlows(gameFlowQuerySchema.parse({ id, target: 'state', compact })).text);
  const revision = z.string().parse(inspect(true).revision);
  const clock = vi.spyOn(Date, 'now');
  return {
    store,
    inspect,
    revision,
    run(input: Record<string, unknown>, version = revision, dryRun = false) {
      now += 500;
      clock.mockReturnValue(now);
      return runGameFlow({ id, revision: version, input, dryRun });
    },
  };
}

const wait = { technique: waitAction.name };

it('returns a fresh usable revision with compact state and leaves dry runs read-only', () => {
  const { store, inspect, run, revision } = setup();
  const dryRun = run(wait, revision, true);
  expect(JSON.parse(dryRun.text)).toEqual({
    dryRun: true,
    ...wait,
    poolCost: 0,
    stabilityCost: 10,
  });
  expect(store.getState().crafting.progressState?.step).toBe(0);

  const reply = JSON.parse(run(wait).text);
  const nextRevision = z.string().parse(reply.newRevision);
  expect(nextRevision).not.toBe(revision);
  expect(reply).toMatchObject({
    progress: { step: 1, stability: 70 },
    outcome: { success: true, stabilityChange: -10, pillsUsed: 0 },
    qualityTier: { currentTier: 0, requiredTier: 4 },
    resources: { buffStacks: {}, pool: expect.any(Number), maxpool: expect.any(Number) },
  });
  expect(run(wait).isError).toBe(true);
  expect(JSON.parse(run(wait, nextRevision).text).progress.step).toBe(2);

  const compact = inspect(true).page.data;
  const full = inspect(false).page.data;
  expect(compact.progress.step).toBe(2);
  expect(compact.progress.stepSnapshots).toBeUndefined();
  expect(full.progressState.stepSnapshots).toBeDefined();
  const queried = JSON.parse(
    readGameState(store.getState(), gameQuerySchema.parse({ section: 'crafting', compact: true }))
      .text,
  ).data;
  expect(queried).toMatchObject(compact);
});

it('uses fresh conditions and technique cooldowns between turns and rejects unknown IDs up front', () => {
  const { store, inspect, run } = setup();
  expect(run({ actions: [wait, { technique: 'Missing' }] }).isError).toBe(true);
  expect(store.getState().crafting.progressState?.step).toBe(0);

  store.dispatch(setCraftingProgress({ nextConditions: ['negative', 'neutral', 'neutral'] }));
  const version = z.string().parse(inspect(true).revision);
  const guarded = JSON.parse(
    run({ actions: [wait, wait], stopIf: { onConditionIn: ['negative'] } }, version).text,
  );
  expect(guarded).toMatchObject({ stopReason: 'condition', progress: { step: 1 } });
  expect(guarded.steps).toHaveLength(1);

  const technique = { technique: cooldownAction.name };
  const reply = JSON.parse(
    run({ actions: [technique, technique] }, z.string().parse(guarded.newRevision)).text,
  );
  expect(reply).toMatchObject({ stopReason: 'requirements', progress: { step: 2 } });
  expect(reply.steps).toHaveLength(1);
});

it('executes a complete sequence and checks the pool guard before starting a turn', () => {
  const { store, inspect, run } = setup();
  const minPool = inspect(true).page.data.resources.pool + 1;
  const actions = [wait, wait, wait];
  const guarded = JSON.parse(run({ actions, stopIf: { minPool } }).text);
  expect(guarded).toMatchObject({ stopReason: 'minPool', steps: [], progress: { step: 0 } });
  const version = z.string().parse(guarded.newRevision);
  const preview = JSON.parse(run({ actions }, version, true).text);
  expect(preview).toMatchObject({ dryRun: true, actions, firstTurn: wait });
  expect(store.getState().crafting.progressState?.step).toBe(0);
  const finished = JSON.parse(run({ actions }, version).text);
  expect(finished).toMatchObject({
    stopReason: 'sequenceComplete',
    steps: [{ step: 1 }, { step: 2 }, { step: 3 }],
    progress: { step: 3 },
  });
});

it('stops on a failed roll or a resource guard and cannot play beyond craft end', () => {
  const { run } = setup(25);
  const failed = JSON.parse(
    run({ actions: [{ technique: riskyAction.name }, wait], stopIf: { onChanceFail: true } }).text,
  );
  expect(failed).toMatchObject({
    stopReason: 'chanceFailed',
    steps: [{ outcome: { success: false, p: 0 } }],
  });
  const guarded = JSON.parse(
    run(
      { actions: [wait, wait], stopIf: { minStability: 10 } },
      z.string().parse(failed.newRevision),
    ).text,
  );
  expect(guarded).toMatchObject({ stopReason: 'minStability', progress: { stability: 5 } });
  expect(guarded.steps).toHaveLength(1);

  const finished = JSON.parse(
    run({ actions: [wait, wait] }, z.string().parse(guarded.newRevision)).text,
  );
  expect(finished).toMatchObject({
    stopReason: 'craftEnded',
    craftComplete: true,
    newRevision: null,
  });
  expect(finished.steps).toHaveLength(1);
});
