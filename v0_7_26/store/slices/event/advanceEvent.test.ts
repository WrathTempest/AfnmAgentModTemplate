import { describe, expect, it, beforeEach, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../..';
import { initEvent, advanceEvent, completeCombat, completeFormationPuzzle, pickChoice, updateState } from './eventSlice';
import { hollowSpine } from '../../../data/mine/vaults/hollowSpine';
import { gatekeeper } from '../../../data/characters/gatekeeper';
import { gateOfSlaughterEnterEventTrigger } from '../../../data/events/gateOfSlaughterEnter';
import { gateOfSlaughterOpen } from '../../../data/locations/coreFormation/gateOfSlaughter';
import { lastSparringPartner } from '../../../data/locations/coreFormation/lastSparringPartner';
import { syntheticZealFound } from '../../../data/flags/eventFlags';
import { formationPuzzleHandoff } from '../../formationPuzzleHandoff';
import { cleanupFormationPuzzle } from '../formationPuzzleSlice';
import { navigate } from '../screenSlice';
import { formationPuzzleOne } from '../../../data/characters/moHaolang/utils/formationPuzzle1';
import { formationToken } from '../../../data/items/tokens/formationToken';
import { setFlags } from '../gameDataSlice';
import { isEventAtEnd } from '../../../screens/event/isEventAtEnd';
import type { EventStep, GameEvent } from '../../../types/event';
import type { PlayerEntity } from '../../../types/entity';
import { t } from '../../../util/translation';
import { formationsLearned } from '../../../data/flags/unlockFlags';
import { learningFormations } from '../../../data/quests/learningFormationsQuest';
import { updateBreakthrough } from '../breakthroughSlice';
import {
  ASPECT_MAX,
  EMPATHY_COMPANION_COOLDOWN_MONTHS,
} from '../../../data/life/manifestationAspects';
import {
  needleFairyDisappearedFlag,
  needleFairyShardFoundFlag,
} from '../../../data/quests/needleFairysDisappearance/questFlags';
import { echoesOfTheForgeLordStep3Complete } from '../../../data/characters/piLip/piLipFlags';
import { piLipSwornSibling } from '../../../data/characters/piLip/relationship/piLipSwornSibling';
import { piLip } from '../../../data/characters/piLip/piLip';
import { getEventCharacterPose, getSpeechImage } from '../../../util/getCharacterVisuals';
import {
  trueBifangFlameFitful,
  trueBifangFlameSteady,
} from '../../../data/items/flames/trueBifangFlame';
import { getItemKey } from '../../../util/itemMatching';
import { updateInventory } from '../inventorySlice';
import { dunlong } from '../../../data/monsters/coreFormation/dunLong';
import * as combatHandler from './stepHandlers/handleCombat';
import { updatePlayer } from '../playerSlice';

/**
 * End-to-end tests for event advancing.
 *
 * These drive a REAL store through the exact thunks the event UI dispatches
 * (`advanceEvent` / `pickChoice`), so the whole `processAdvance` pipeline runs
 * verbatim: the per-step handlers, the `doSingleAdvance` loop, and crucially the
 * look-ahead that auto-advances trailing non-interactive steps onto a choice or
 * the end of the event. Nothing here mocks the reducer or short-circuits the
 * advance logic.
 */

type Store = ReturnType<typeof makeStore>;

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }).concat(formationPuzzleHandoff),
  });

// Mirror of eventSlice's internal getCurrentStep so tests can assert on the
// live current step exactly as the UI's EventActionComponent reads it.
const currentStep = (store: Store): EventStep | undefined => {
  const { eventStepStack, indexStack } = store.getState().gameEvent;
  if (!eventStepStack.length || !indexStack.length) return undefined;
  return eventStepStack[eventStepStack.length - 1][indexStack[indexStack.length - 1]];
};

const atEnd = (store: Store): boolean => {
  const { eventStepStack, indexStack } = store.getState().gameEvent;
  return isEventAtEnd(eventStepStack, indexStack);
};

const historyText = (store: Store): string =>
  store
    .getState()
    .gameEvent.textHistory.map((h) => t(h.text))
    .join('\n');

const start = (store: Store, steps: EventStep[], flags: Record<string, number> = {}) => {
  // Seed the flag map (a started game always has one) so flag reads don't hit
  // the empty gameData initial state.
  store.dispatch(setFlags(flags));
  const gameEvent: GameEvent = { location: 'Test Grounds', steps };
  store.dispatch(initEvent({ player: store.getState().player.player as PlayerEntity, gameEvent }));
};

const advance = (store: Store) => store.dispatch(advanceEvent());

// Step kinds where the event UI (useEventContinueAction) shows no Continue
// button and instead hands off to a screen or waits for a pick. Advancing past
// one of these is something the player can never do, so the test harness must
// stop on them too.
const STOP_KINDS = new Set([
  'choice',
  'combat',
  'fightCharacter',
  'crafting',
  'dualCultivation',
  'tournament',
  'stoneCutting',
  'formationPuzzle',
  'auction',
  'tradeWithCharacter',
  'giveItem',
  'raiseHiddenPotential',
  'studyItem',
]);

// Advance the way a player clicking "Continue" would: keep going until the
// event ends or stops on a step that needs an explicit action, with a hard
// guard so a soft-lock fails loudly instead of hanging the test.
const drainToStop = (store: Store, max = 100) => {
  for (let i = 0; i < max; i++) {
    const kind = currentStep(store)?.kind;
    if (atEnd(store) || (kind && STOP_KINDS.has(kind))) return;
    advance(store);
  }
  throw new Error('drainToStop: event never reached a stopping point or the end');
};

const text = (t: string): EventStep => ({ kind: 'text', text: t });

let store: Store;
beforeEach(() => {
  vi.restoreAllMocks();
  store = makeStore();
});

it.each([false, true])('awards the sparring puppet talisman only on victory (won=%s)', (won) => {
  start(store, lastSparringPartner.event);
  drainToStop(store);
  store.dispatch(pickChoice(0));
  const combat = currentStep(store);
  if (combat?.kind !== 'combat') throw new Error('Expected the sparring bout');
  expect(combat.enemies[0].name).toBe('The Last Sparring Partner');
  store.dispatch(completeCombat(won, store.getState().combat.playerState!, combat.enemies, []));
  drainToStop(store);
  expect(Boolean(store.getState().gameData.flags[syntheticZealFound])).toBe(won);
  expect(
    store.getState().inventory.items.filter((item) => item.name === 'Synthetic Zeal Talisman'),
  ).toHaveLength(won ? 1 : 0);
});

it.each([
  { encounter: 'first challenge', won: false },
  { encounter: 'rematch', won: false },
  { encounter: 'rematch', won: true },
])('restores starting HP only on Gatekeeper defeat ($encounter, won=$won)', ({ encounter, won }) => {
  const player = { ...store.getState().player.player, hp: 1234, injured: false, qiDroplets: 3 };
  store.dispatch(updatePlayer(player));
  if (encounter === 'first challenge') {
    start(store, gateOfSlaughterEnterEventTrigger.event.steps);
    drainToStop(store);
    store.dispatch(pickChoice(0));
    drainToStop(store);
    store.dispatch(pickChoice(0));
  } else {
    const def = gatekeeper.definitions[0];
    if (def.kind !== 'neutral' || !def.talkInteraction?.[0]) throw new Error('Missing rematch');
    start(store, def.talkInteraction[0].event);
  }
  drainToStop(store);
  const { playerState, enemies } = store.getState().combat;
  if (!playerState) throw new Error('Expected Gatekeeper combat');
  expect(enemies[0].name).toBe(gatekeeper.name);
  const stats = { ...playerState.stats, hp: won ? 1 : 0, qiDroplets: 2 };
  store.dispatch(completeCombat(won, { ...playerState, stats }, enemies, []));
  drainToStop(store);

  expect(store.getState().player.player).toMatchObject({
    hp: won ? 1 : player.hp,
    injured: false,
    qiDroplets: 2,
  });
  expect(Boolean(store.getState().gameData.flags[gateOfSlaughterOpen])).toBe(won);
});

describe('event character timing', () => {
  it('shows Pi Lip smiling after the player confirms the lovers path through sunrise (#16548)', () => {
    const event = piLipSwornSibling.progressionEvent;
    if (!event) throw new Error('Missing Dawn Promise');
    start(store, event.event);
    const pose = () => getEventCharacterPose(store.getState().gameEvent);
    drainToStop(store);
    for (let i = 0; i < 3; i++) {
      store.dispatch(pickChoice(0));
      drainToStop(store);
    }
    expect(historyText(store)).toContain('Are you sure?');
    expect(pose()).toBe('serious');
    store.dispatch(pickChoice(0));
    drainToStop(store);
    expect(historyText(store)).toContain('You watch the sun come up');
    expect(store.getState().gameEvent.textHistory.at(-1)?.character).toBeUndefined();
    expect(pose()).toBe('smiling');
    expect(getSpeechImage(piLip, {}, pose())).toBe(piLip.poses?.smiling);
  });

  it('lets the listener react during group narration without making either character speak', () => {
    start(store, [
      { kind: 'setMultiCharacter', left: [piLip.name], right: ['Tidao Feng'] },
      { kind: 'speech', character: 'Tidao Feng', text: 'Well?', pose: 'stern' },
      { kind: 'pose', character: piLip.name, pose: 'smiling' },
      text('Pi Lip smiles.'),
    ]);
    drainToStop(store);
    const scene = store.getState().gameEvent;
    expect(scene.textHistory).toHaveLength(2);
    expect(scene.character).toBeUndefined();
    expect(getEventCharacterPose(scene, piLip.name)).toBe('smiling');
    expect(getEventCharacterPose(scene, 'Tidao Feng')).toBeUndefined();
  });

  it('keeps a silent reaction through narration and resets it on the next unposed speech', () => {
    start(store, [
      { kind: 'speech', character: piLip.name, text: 'Hello.', pose: 'worried' },
      { kind: 'pose', character: piLip.name, pose: 'smiling' },
      text('He smiles.'),
      text('You sit down.'),
      { kind: 'speech', character: piLip.name, text: 'Ready?' },
    ]);
    for (const expected of ['worried', 'smiling', 'smiling', undefined]) {
      advance(store);
      expect(getEventCharacterPose(store.getState().gameEvent)).toBe(expected);
    }
    expect(store.getState().gameEvent.textHistory).toHaveLength(4);
  });

  it('applies a pose at a choice without revealing an absent character or adding a click', () => {
    start(store, [
      { kind: 'setCharacter', character: piLip.name },
      { kind: 'pose', character: 'Tidao Feng', pose: 'angry' },
      { kind: 'pose', character: piLip.name, pose: 'smiling' },
      { kind: 'choice', choices: [{ text: 'Continue', children: [] }] },
    ]);
    advance(store);
    expect(currentStep(store)?.kind).toBe('choice');
    const scene = store.getState().gameEvent;
    expect(scene.character).toBe(piLip.name);
    expect(scene.poseOverrides).toEqual({ [piLip.name]: 'smiling' });
    expect(scene.textHistory).toHaveLength(0);
  });

  it('shows a character only when their speech step is reached', () => {
    start(store, [
      text('The room is empty.'),
      { kind: 'speech', character: 'Tidao Feng', text: 'Hello.' },
    ]);

    expect(store.getState().gameEvent.character).toBeUndefined();
    advance(store);
    expect(store.getState().gameEvent.character).toBeUndefined();
    advance(store);
    expect(store.getState().gameEvent.character).toBe('Tidao Feng');
  });

  it('preserves an explicitly configured starting character', () => {
    const gameEvent: GameEvent = {
      location: 'Test Grounds',
      character: 'Tidao Feng',
      steps: [text('The conversation continues.')],
    };
    store.dispatch(
      initEvent({ player: store.getState().player.player as PlayerEntity, gameEvent }),
    );

    expect(store.getState().gameEvent.character).toBe('Tidao Feng');
  });
});

describe('advanceEvent - manifestation companion', () => {
  it('starts event crafting and persists its cooldown from frozen Redux state', () => {
    const breakthrough = store.getState().breakthrough;
    store.dispatch(
      updateBreakthrough({
        ...breakthrough,
        lifeFlourishing: {
          unlockedSpecies: ['Inkubi'],
          storedFigments: [{ id: 'companion', primarySpecies: 'Inkubi', stances: [] }],
          manifestation: {
            name: 'Companion',
            figmentId: 'companion',
            birthYear: 1,
            birthMonth: 1,
            creativity: 0,
            empathy: ASPECT_MAX,
            agency: 0,
            focus: 'empathy',
            locationName: 'Test Grounds',
            monthsAtLocation: 0,
            log: [],
            daysSinceLastLog: 0,
            seenEvents: [],
            randomEventCooldown: 0,
            creativityGiftCooldown: 0,
            empathyCompanionCooldown: 0,
            recentConsumption: [],
          },
        },
      }),
    );
    vi.spyOn(Math, 'random').mockReturnValue(0);
    start(store, [
      {
        kind: 'crafting',
        recipe: 'Test Recipe',
        basicCraftSkill: 0,
        perfectCraftSkill: 0,
        perfect: [],
        basic: [],
        failed: [],
      },
    ]);

    expect(() => advance(store)).not.toThrow();
    expect(
      store.getState().breakthrough.lifeFlourishing?.manifestation?.empathyCompanionCooldown,
    ).toBe(EMPATHY_COMPANION_COOLDOWN_MONTHS);
    expect(store.getState().gameEvent.empathyCraftingOverride?.name).toBe('Empathy Presence');
  });
});

describe('advanceEvent - flat events', () => {
  it('prepares combat once when the player continues past the preceding text', () => {
    const prepareCombat = vi.spyOn(combatHandler, 'handleCombat');
    start(store, [text('Test'), { kind: 'combat', enemies: [dunlong], victory: [], defeat: [] }]);
    advance(store);
    expect(currentStep(store)?.kind).toBe('text');
    expect(prepareCombat).not.toHaveBeenCalled();
    advance(store);
    expect(prepareCombat).toHaveBeenCalledTimes(1);
    expect(store.getState().combat.enemyState?.name).toBe(dunlong.name);
  });

  it('isolates favorited items during speculative advancement of replaceItem', () => {
    const oldFlame = { name: trueBifangFlameFitful.name, stacks: 1 };
    const oldFavorite = getItemKey(oldFlame);
    const newFavorite = getItemKey({ ...oldFlame, name: trueBifangFlameSteady.name });

    store.dispatch(
      updatePlayer({
        ...store.getState().player.player,
        flame: oldFlame,
      }),
    );
    store.dispatch(
      updateInventory({
        ...store.getState().inventory,
        favoritedItems: [oldFavorite],
      }),
    );
    start(store, [
      text('The flame surges.'),
      {
        kind: 'replaceItem',
        source: { name: trueBifangFlameFitful.name },
        target: { name: trueBifangFlameSteady.name },
      },
      text('The flame steadies.'),
    ]);

    advance(store);

    expect(store.getState().inventory.favoritedItems).toEqual([oldFavorite]);
    expect(store.getState().player.player.flame?.name).toBe(trueBifangFlameFitful.name);

    advance(store);

    expect(store.getState().inventory.favoritedItems).toEqual([newFavorite]);
    expect(store.getState().player.player.flame?.name).toBe(trueBifangFlameSteady.name);
  });

  it('reconciles character-owned sect statuses from existing story flags', () => {
    start(store, [
      text('The sect records are updated.'),
      {
        kind: 'flag',
        flag: needleFairyDisappearedFlag,
        value: '1',
        global: true,
      },
      {
        kind: 'flag',
        flag: needleFairyShardFoundFlag,
        value: '1',
        global: true,
      },
      {
        kind: 'flag',
        flag: echoesOfTheForgeLordStep3Complete,
        value: '1',
        global: true,
      },
    ]);

    drainToStop(store);

    const needleFairy = store
      .getState()
      .sect.authoredMembers.find(
        (member) => member.memberType === 'character' && member.characterName === 'Needle Fairy',
      );
    const forgelord = store
      .getState()
      .sect.authoredMembers.find(
        (member) => member.memberType === 'character' && member.characterName === 'Forgelord',
      );
    expect(needleFairy?.status).toBe('dead');
    expect(forgelord?.status).toBe('dead');
  });

  it('never publishes an active event with no steps and no history', () => {
    start(store, []);

    advance(store);

    const eventState = store.getState().gameEvent;
    expect(eventState.gameEvent).toBeUndefined();
    expect(eventState.eventStepStack).toEqual([]);
    expect(eventState.textHistory).toEqual([]);
  });

  it('renders each text step in order, one advance at a time', () => {
    start(store, [text('Alpha'), text('Beta'), text('Gamma')]);

    advance(store);
    expect(currentStep(store)).toEqual(text('Alpha'));
    expect(atEnd(store)).toBe(false);
    expect(historyText(store)).toContain('Alpha');
    expect(historyText(store)).not.toContain('Beta');

    advance(store);
    expect(currentStep(store)).toEqual(text('Beta'));
    expect(historyText(store)).toContain('Beta');

    // The look-ahead reveals the final step together with the end of the event,
    // so the last advance both shows Gamma and lands on the end (Return).
    advance(store);
    expect(historyText(store)).toContain('Gamma');
    expect(atEnd(store)).toBe(true);
  });

  it('handles an empty event without crashing or soft-locking', () => {
    start(store, []);
    advance(store);
    expect(atEnd(store)).toBe(true);
    expect(store.getState().gameEvent.textHistory).toHaveLength(0);
  });

  it('does not lose the final text step to the end-of-event look-ahead', () => {
    // Regression guard: the look-ahead skips a trailing plain step onto the end,
    // but only AFTER it has been rendered. The last line must still appear.
    start(store, [text('Only line')]);
    drainToStop(store);
    expect(atEnd(store)).toBe(true);
    expect(historyText(store)).toContain('Only line');
  });
});

describe('advanceEvent - choices', () => {
  const choiceEvent = (): EventStep[] => [
    text('You reach a fork.'),
    {
      kind: 'choice',
      choices: [
        { text: 'Go left', children: [text('Left path taken.')] },
        { text: 'Go right', children: [text('Right path taken.')] },
      ],
    },
    text('You continue onward.'),
  ];

  it('auto-advances the lead-in text onto the choice so both show together', () => {
    start(store, choiceEvent());

    // A single advance renders the intro text AND lands on the choice, because
    // the look-ahead pulls a choice up next to its preceding text.
    advance(store);
    expect(historyText(store)).toContain('You reach a fork.');
    expect(currentStep(store)?.kind).toBe('choice');
    // A choice is never auto-advanced past: the player must pick.
    expect(atEnd(store)).toBe(false);
  });

  it('follows the chosen branch, records the pick, then rejoins the trunk', () => {
    start(store, choiceEvent());
    advance(store);

    store.dispatch(pickChoice(0));
    expect(historyText(store)).toContain('Go left'); // the pick is echoed to history
    expect(historyText(store)).toContain('Left path taken.');
    expect(historyText(store)).not.toContain('Right path taken.');

    drainToStop(store);
    expect(historyText(store)).toContain('You continue onward.');
    expect(atEnd(store)).toBe(true);
  });

  it('selects the second branch when picked', () => {
    start(store, choiceEvent());
    advance(store);

    store.dispatch(pickChoice(1));
    expect(historyText(store)).toContain('Right path taken.');
    expect(historyText(store)).not.toContain('Left path taken.');
  });

  it('falls through an empty branch straight to the trunk without hanging', () => {
    start(store, [
      text('Pick something.'),
      {
        kind: 'choice',
        choices: [
          { text: 'Do nothing', children: [] },
          { text: 'Do something', children: [text('Something happened.')] },
        ],
      },
      text('The story moves on.'),
    ]);
    advance(store);
    expect(currentStep(store)?.kind).toBe('choice');

    store.dispatch(pickChoice(0));
    // Empty branch: no branch text, but the trunk must still resolve and end.
    expect(historyText(store)).not.toContain('Something happened.');
    expect(historyText(store)).toContain('The story moves on.');
    expect(atEnd(store)).toBe(true);
  });
});

describe('advanceEvent - conditionals', () => {
  it('renders the first matching branch and skips the rest', () => {
    start(store, [
      {
        kind: 'conditional',
        branches: [
          { condition: '0', children: [text('Never shown.')] },
          { condition: '1', children: [text('Matched branch.')] },
          { condition: '1', children: [text('Later branch, also skipped.')] },
        ],
      },
      text('After the conditional.'),
    ]);
    drainToStop(store);
    expect(historyText(store)).toContain('Matched branch.');
    expect(historyText(store)).not.toContain('Never shown.');
    expect(historyText(store)).not.toContain('Later branch, also skipped.');
    expect(historyText(store)).toContain('After the conditional.');
    expect(atEnd(store)).toBe(true);
  });

  it('falls through when no branch matches', () => {
    start(store, [
      {
        kind: 'conditional',
        branches: [{ condition: '0', children: [text('Unreachable.')] }],
      },
      text('Fell through.'),
    ]);
    drainToStop(store);
    expect(historyText(store)).not.toContain('Unreachable.');
    expect(historyText(store)).toContain('Fell through.');
    expect(atEnd(store)).toBe(true);
  });

  it('handles a matched branch with empty children as a no-op', () => {
    start(store, [
      {
        kind: 'conditional',
        branches: [{ condition: '1', children: [] }],
      },
      text('Trunk continues.'),
    ]);
    drainToStop(store);
    expect(historyText(store)).toContain('Trunk continues.');
    expect(atEnd(store)).toBe(true);
  });

  it('reads a flag written earlier in the same event', () => {
    start(store, [
      { kind: 'flag', flag: 'gate', value: '1', global: false },
      {
        kind: 'conditional',
        branches: [
          { condition: 'gate == 1', children: [text('Gate is open.')] },
          { condition: '1', children: [text('Gate is shut.')] },
        ],
      },
    ]);
    drainToStop(store);
    expect(historyText(store)).toContain('Gate is open.');
    expect(historyText(store)).not.toContain('Gate is shut.');
  });
});

describe('advanceEvent - formation puzzle handoff', () => {
  it.each(['success', 'failure'] as const)('handles the Return Channel %s outcome', (outcome) => {
    const chamber = hollowSpine.nodes.find((node) => node.id === 'returnChannel')?.chamber;
    if (chamber?.kind !== 'event') throw new Error('Missing Return Channel event');
    start(store, [...chamber.event, { kind: 'flag', flag: 'complete', value: '1', global: false }], {
      [formationsLearned]: 1,
    });
    drainToStop(store);
    expect(currentStep(store)?.kind).toBe('formationPuzzle');
    store.dispatch(completeFormationPuzzle(outcome, {}, {}));
    drainToStop(store);
    const state = store.getState();
    expect(state.gameEvent.flags.complete).toBe(outcome === 'success' ? 1 : undefined);
  });

  const puzzleStep = (): Extract<EventStep, { kind: 'formationPuzzle' }> => ({
    kind: 'formationPuzzle',
    displayName: 'Pit Floor',
    flagPrefix: 'testPuzzle',
    layout: `
      . .
      . .
    `,
    pool: { nodes: [], glyphs: [] },
    winCondition: [],
    success: [text('The seal opens.')],
    failure: [
      { kind: 'flag', flag: 'complete', value: '0', global: false },
      text('The energies never seem sufficient.'),
    ],
  });

  const skipFormation = (flags: Record<string, number>) => {
    const snapshot = store.getState().formationPuzzle.eventStateSnapshot;
    if (!snapshot) throw new Error('Missing puzzle snapshot');
    const resumed = structuredClone(snapshot);
    const depth = resumed.indexStack.length - 1;
    const puzzle = resumed.eventStepStack[depth][resumed.indexStack[depth]];
    if (puzzle.kind !== 'formationPuzzle') throw new Error('Expected formation');
    // FormationFriend publishes these three plain actions with success[0] selected.
    Object.assign(resumed.flags, flags);
    resumed.indexStack[depth]++;
    resumed.eventStepStack.push(structuredClone(puzzle.success));
    resumed.indexStack.push(0);
    store.dispatch(updateState(resumed));
    store.dispatch(cleanupFormationPuzzle());
    store.dispatch(navigate('location'));
  };

  it('runs the success frame submitted by a screen-skipping mod from its first step', () => {
    start(store, [...formationPuzzleOne, { kind: 'flag', flag: 'rewardGiven', value: '1', global: true }], {
      [formationsLearned]: 1,
    });
    drainToStop(store);
    skipFormation({ p1_a6_count: 1, p1_a6: 9999 });
    drainToStop(store);
    store.dispatch(cleanupFormationPuzzle());
    const state = store.getState();
    expect(state.inventory.items.find((item) => item.name === formationToken.name)?.stacks).toBe(9);
    expect(state.gameData.flags.rewardGiven).toBe(1);
    expect(state.gameData.flags.formationsSolvedTotal).toBe(1);
    expect(state.gameEvent.flags.p1_a6).toBe(9999);
    expect(state.gameEvent.flags.p1_a6_count).toBe(1);
  });

  it('executes a leading seal flag and preserves optional objectives and a following puzzle', () => {
    const puzzle = puzzleStep();
    start(store, [
      {
        ...puzzle,
        success: [
          { kind: 'flag', flag: 'sealOpen', value: '1', global: true },
          {
            kind: 'conditional',
            branches: [{
              condition: 'testPuzzle_o3_count == 2',
              children: [{ kind: 'flag', flag: 'bonus', value: '2', global: true }],
            }],
          },
        ],
      },
      { ...puzzle, flagPrefix: 'nextPuzzle' },
    ], { [formationsLearned]: 1 });
    drainToStop(store);
    skipFormation({ testPuzzle_o3_count: 2 });
    const state = store.getState();
    expect(state.gameData.flags).toMatchObject({ sealOpen: 1, bonus: 2, formationsSolvedTotal: 1 });
    expect(state.formationPuzzle.active?.flagPrefix).toBe('nextPuzzle');
  });

  it('reopens a dismissed puzzle when Recover has no submitted outcome', () => {
    start(store, [text('A formation bars the way.'), puzzleStep()], { [formationsLearned]: 1 });
    drainToStop(store);
    store.dispatch(cleanupFormationPuzzle());
    advance(store);
    expect(store.getState().formationPuzzle.active?.flagPrefix).toBe('testPuzzle');
    expect(currentStep(store)?.kind).toBe('formationPuzzle');
  });

  it('hands control to the puzzle screen when formations are learned', () => {
    start(store, [text('A formation bars the way.'), puzzleStep()], {
      [formationsLearned]: 1,
    });
    drainToStop(store);

    // The step stays current so determineCurrentScreen switches to the puzzle,
    // and the puzzle state is initialised for the screen to render.
    expect(currentStep(store)?.kind).toBe('formationPuzzle');
    expect(store.getState().formationPuzzle.active).toBeDefined();
    expect(store.getState().formationPuzzle.active?.flagPrefix).toBe('testPuzzle');
    // It must NOT have run the failure branch.
    expect(historyText(store)).not.toContain('The energies never seem sufficient.');
  });

  it('renders the "learn formations" fallback text before failing when unlearned', () => {
    // Regression: the fallback steps were pushed but the first one was left
    // current-yet-unprocessed, so it was silently skipped and the player jumped
    // straight to the failure text with no explanation.
    start(store, [text('A formation bars the way.'), puzzleStep()]);
    drainToStop(store);

    expect(historyText(store)).toContain('teach you about formations');
    expect(historyText(store)).toContain('The energies never seem sufficient.');
    // The unlearned path never opens the puzzle screen.
    expect(store.getState().formationPuzzle.active).toBeUndefined();
    // It grants the Learning Formations quest on the way through.
    expect(store.getState().quests.quests.some((q) => q.name === learningFormations.name)).toBe(
      true,
    );
  });
});
