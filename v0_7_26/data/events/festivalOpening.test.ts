// @vitest-environment jsdom
import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it, vi } from 'vitest';
import { rootReducer } from '../../store';
import {
  advanceEvent,
  endEvent,
  pickChoice,
  startEvent,
} from '../../store/slices/event/eventSlice';
import {
  addQuest,
  getQuestCurrentStepIndex,
  markQuestEventComplete,
} from '../../store/slices/questSlice';
import { updatePlayer } from '../../store/slices/playerSlice';
import { addItemBatch, removeItem } from '../../store/slices/inventorySlice';
import { setFlag } from '../../store/slices/gameDataSlice';
import { setRelationshipEventSeen } from '../../store/slices/charactersSlice';
import {
  consumePill,
  executeTechnique,
  initCrafting,
} from '../../store/slices/crafting/craftingSlice';
import { festivalBakingQuest, festivalTrainingQuest } from '../quests/festivalQuests';
import { festivalBaker } from '../characters/tutorialFestivalCharacters';
import { tutorialFestival } from '../locations/tutorialFestival';
import { festivalLocationId } from '../locations/locationNames';
import {
  festivalDumpling,
  perfectFestivalDumpling,
  festivalDumplingRecipe,
  festivalIngredients,
} from '../items/tutorialFestivalItems';
import { controlPillMap } from '../items/pills/craftingPills/controlPill';
import {
  newGameActions,
  simpleFusion,
  simpleRefine,
  forcefulStabilize,
} from '../crafting/newGameActions';
import { qiPunch, qiBlock, qiRecovery } from '../techniques/none/newGame';
import { waitAction } from '../crafting/waitAction';
import {
  festivalBakeryVisited,
  festivalInductionActive,
  festivalManualChosen,
} from '../tutorial/festivalFlags';
import { festivalInductionQuest } from '../quests/festivalInductionQuest';
import { trialsOfWorthinessQuest } from '../quests/trialsOfWorthinessQuest';
import { tutorialComplete } from '../quests/questFlags';
import { luGian, luGianReturnToSectTutorial } from '../characters/luGian';
import { nineMountainSectName } from '../locations/locationNames';
import { getCharacterLocation } from '../../util/getCharacterLocation';
import { createPlayerCraftingEntity } from '../../util/createPlayerCraftingEntity';
import { getFlags } from '../../util/getFlags';
import { getMasteryQiCost } from '../../util/masteryUtils';
import { evalExp, setExpressionRandomSource } from '../../util/evalExpNoFloor';
import type { EventStep } from '../../types/event';
import type { Quest } from '../../types/quest';
import { manualsMap } from '../manuals/manuals';
import { skipFestivalEvent } from './festivalOpening';
import { festivalFriendsIntroEvent } from './friendsIntro';

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (defaults) => defaults({ serializableCheck: false, immutableCheck: false }),
  });
type TestStore = ReturnType<typeof makeStore>;

const play = (store: TestStore, steps: EventStep[], ...choices: string[]) => {
  store.dispatch(
    startEvent({
      player: store.getState().player.player,
      gameEvent: { location: festivalLocationId, steps },
    }),
  );
  for (let i = 0; i < 100; i++) {
    const event = store.getState().gameEvent;
    const step = event.eventStepStack.at(-1)?.[event.indexStack.at(-1) ?? -1];
    if (!step) {
      store.dispatch(endEvent());
      return;
    }
    if (step.kind === 'choice') {
      const index = step.choices.findIndex((choice) => choices.some((text) => choice.text === text));
      if (index === -1 && step.choices.length !== 1)
        throw new Error('Choose an explicit route for this event');
      store.dispatch(pickChoice(index === -1 ? 0 : index));
      continue;
    }
    if (step.kind === 'combat') throw new Error('Unexpected combat');
    store.dispatch(advanceEvent());
  }
  throw new Error('Event did not terminate');
};

const currentQuestStep = (store: TestStore, quest: Quest) => {
  const progress = store.getState().quests.quests.find((entry) => entry.name === quest.name);
  if (!progress) throw new Error('Quest has not been accepted');
  const index = getQuestCurrentStepIndex(progress, getFlags(store.getState(), {}));
  return { index, step: quest.steps[index] };
};

const speak = (store: TestStore, quest: Quest) => {
  const { index, step } = currentQuestStep(store, quest);
  if (step?.kind !== 'speakToCharacter') throw new Error('Quest is not ready for conversation');
  play(store, step.event);
  store.dispatch(markQuestEventComplete({ name: quest.name, stepIndex: index }));
};

const bakerTalk = () => {
  const def = festivalBaker.definitions[0];
  if (def.kind === 'enemy' || !def.talkInteraction) throw new Error('Missing baker interaction');
  return def.talkInteraction[0].event;
};

const enterPagoda = (store: TestStore) => {
  const building = tutorialFestival.buildings?.find((entry) => entry.kind === 'crafting');
  if (building?.kind !== 'crafting' || !building.introduction)
    throw new Error('Missing Pagoda introduction');
  if (evalExp(building.introduction.condition, getFlags(store.getState(), {})))
    play(store, building.introduction.steps);
};

const preparePlayer = (store: TestStore) =>
  store.dispatch(
    updatePlayer({
      ...store.getState().player.player,
      knownTechniques: [{ name: qiPunch.name }, { name: qiBlock.name }],
      stances: [{ name: 'Practice', techniques: [qiPunch.name, qiPunch.name] }],
      craftingTechniques: newGameActions.map((action) => ({ technique: action.name })),
      craftingLoadout: newGameActions.map((action) => action.name),
    }),
  );

// These exercise festival-specific handoffs and recovery, not generic event,
// crafting, mastery-roll, migration, or tournament behavior covered elsewhere.
describe('festival custom flows', () => {
  it.each([
    ['Fist', 'Advancing Fist Manual'],
    ['Blossom', 'Twisted Thorns'],
    ['Cloud', 'Sudden Squall'],
    ['Celestial', 'Lunar Embrace'],
    ['Blood', 'Re-Absorb'],
    ['Weapon', 'Dancing Armament'],
    ['Sect Favour', ''],
  ])('grants the original festival reward for %s on tutorial skip', (school, name) => {
    const label = name
      ? `${school}: ${name}`
      : 'Skip choosing a manual and receive 1,000 Sect Favour';
    const store = makeStore();
    const originalManuals = store.getState().player.knownManuals;
    store.dispatch(
      startEvent({
        player: store.getState().player.player,
        gameEvent: skipFestivalEvent,
      }),
    );

    let choseReward = false;
    for (let i = 0; i < 100; i++) {
      const event = store.getState().gameEvent;
      const step = event.eventStepStack.at(-1)?.[event.indexStack.at(-1) ?? -1];
      if (!step) {
        store.dispatch(endEvent());
        break;
      }
      if (step.kind === 'choice') {
        const rewardIndex = step.choices.findIndex((choice) => choice.text === label);
        if (rewardIndex !== -1) {
          choseReward = true;
          store.dispatch(pickChoice(rewardIndex));
        } else {
          if (step.choices.length !== 1) throw new Error('Unexpected manual choice');
          store.dispatch(pickChoice(0));
        }
        continue;
      }
      if (step.kind === 'combat') throw new Error('Unexpected combat');
      store.dispatch(advanceEvent());
    }

    expect(choseReward).toBe(true);
    const state = store.getState();
    if (name) {
      expect(state.player.knownManuals).toEqual([...originalManuals, { name }]);
      const learned = state.player.player.knownTechniques.map((technique) => technique.name);
      for (const stance of manualsMap[name].style.stances) {
        expect(learned).toEqual(expect.arrayContaining(stance.stance));
      }
    } else {
      expect(state.inventory.favour).toBe(1000);
      expect(state.player.knownManuals).toEqual(originalManuals);
    }
    expect(store.getState().gameData.flags[festivalManualChosen]).toBe(1);
  });

  it.each([
    [0, 'Advancing Fist Manual'],
    [0.25, 'Twisted Thorns'],
    [0.4, 'Sudden Squall'],
    [0.55, 'Lunar Embrace'],
    [0.75, 'Re-Absorb'],
    [0.95, 'Dancing Armament'],
    [1, 'Dancing Armament'],
  ])('grants exactly one manual on Third Mountain for a random roll of %s', (roll, name) => {
    const store = makeStore();
    store.dispatch(updatePlayer({ ...store.getState().player.player, realm: 'bodyForging' }));
    store.dispatch(setFlag({ flag: festivalInductionActive, value: 1 }));
    const originalManuals = store.getState().player.knownManuals;
    const restoreRandom = setExpressionRandomSource(() => roll);
    try {
      play(store, festivalFriendsIntroEvent.steps, 'Pick one at random', '"I\'m in"');
    } finally {
      restoreRandom();
    }
    expect(store.getState().player.knownManuals).toEqual([...originalManuals, { name }]);
    expect(store.getState().gameData.flags[festivalManualChosen]).toBe(1);
  });

  it('leaves an existing festival manual in place at the cohort introduction', () => {
    const store = makeStore();
    store.dispatch(updatePlayer({ ...store.getState().player.player, realm: 'bodyForging' }));
    store.dispatch(setFlag({ flag: festivalInductionActive, value: 1 }));
    store.dispatch(setFlag({ flag: festivalManualChosen, value: 1 }));
    const originalManuals = store.getState().player.knownManuals;
    play(store, festivalFriendsIntroEvent.steps, '"I\'m in"');
    expect(store.getState().player.knownManuals).toEqual(originalManuals);
  });

  it('Tidao hands off the Trials quest when she finishes induction', () => {
    const store = makeStore();
    store.dispatch(updatePlayer({ ...store.getState().player.player, realm: 'bodyForging' }));
    const step = festivalInductionQuest.steps[2];
    if (step.kind !== 'event') throw new Error('Missing induction handoff');
    play(store, step.event.steps);

    expect(store.getState().gameData.flags[tutorialComplete]).toBe(1);
    expect(
      store.getState().quests.quests.some((quest) => quest.name === trialsOfWorthinessQuest.name),
    ).toBe(true);
    expect(store.getState().gameData.flags.firstMountainUnlocked).toBe(1);
  });

  it.each([0, 1])(
    'Lu Gian stays for induction, then resumes his route regardless of the removed return errand flag (%s)',
    (returnFlag) => {
      const store = makeStore();
      store.dispatch(setRelationshipEventSeen(luGian.name));
      const state = store.getState();
      const character = state.characters.characterData[luGian.name];
      const flags = {
        missionHallTutorialCompleted: 1,
        [luGianReturnToSectTutorial]: returnFlag,
      };
      const locate = (complete: number, cycle: number) =>
        getCharacterLocation(
          luGian,
          { ...character, locationCycleIndex: cycle },
          { ...flags, [tutorialComplete]: complete },
          false,
          '',
          state.fallenStar,
        );

      expect(locate(0, 0)).toBe(nineMountainSectName);
      expect(locate(1, 0)).toBe('');
      expect(locate(1, 1)).toBe(nineMountainSectName);
    },
  );

  it('the Pagoda introduction supplies a usable recipe and pill without repeating its supplies on re-entry', () => {
    const store = makeStore();
    preparePlayer(store);
    store.dispatch(addQuest(festivalBakingQuest.name));
    enterPagoda(store);
    expect(
      store
        .getState()
        .inventory.recipes.some((recipe) => recipe.name === festivalDumplingRecipe.name),
    ).toBe(true);
    expect(store.getState().gameData.flags[festivalBakeryVisited]).toBe(1);
    const before = store.getState().inventory;
    enterPagoda(store);
    expect(store.getState().inventory).toEqual(before);

    const state = store.getState();
    store.dispatch(
      initCrafting({
        player: createPlayerCraftingEntity(state.player.player, state.breakthrough),
        recipe: festivalDumplingRecipe,
        gameFlags: getFlags(state, {}),
      }),
    );
    // Use the actual supplied pill and actions against the actual festival recipe.
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.5);
    try {
      store.dispatch(consumePill(controlPillMap.mundane));
      store.dispatch(executeTechnique(simpleRefine));
      store.dispatch(executeTechnique(simpleFusion));
      for (let turn = 0; turn < 50; turn++) {
        const craft = store.getState().crafting;
        if (!craft.progressState || !craft.recipeStats)
          throw new Error('Craft was not initialized');
        if (craft.progressState.completion >= craft.recipeStats.completion) break;
        if (craft.progressState.stability <= 0) break;
        store.dispatch(
          executeTechnique(craft.progressState.stability <= 20 ? forcefulStabilize : simpleFusion),
        );
      }
    } finally {
      random.mockRestore();
    }
    const craft = store.getState().crafting;
    expect(craft.progressState?.completion).toBeGreaterThanOrEqual(
      craft.recipeStats?.completion ?? Infinity,
    );
    expect(craft.progressState?.perfection).toBeGreaterThan(0);
    expect(craft.progressState?.stability).toBeGreaterThan(0);
    expect(craft.player?.stats.pool).toBeGreaterThanOrEqual(0);
    expect(currentQuestStep(store, festivalBakingQuest).step?.kind).toBe('condition');
  });

  it('the baker replenishes exhausted ingredients, but never duplicates an existing supply or refills a completed request', () => {
    const store = makeStore();
    store.dispatch(addQuest(festivalBakingQuest.name));
    play(store, bakerTalk());
    expect(
      store.getState().inventory.items.some((item) => item.name === festivalIngredients.name),
    ).toBe(false);
    enterPagoda(store);
    const supply = store
      .getState()
      .inventory.items.find((item) => item.name === festivalIngredients.name);
    if (!supply) throw new Error('Introduction supplied no ingredients');
    play(store, bakerTalk());
    expect(store.getState().inventory.items.find((item) => item.name === supply.name)?.stacks).toBe(
      supply.stacks,
    );
    store.dispatch(removeItem(supply));
    play(store, bakerTalk());
    const refill = store.getState().inventory.items.find((item) => item.name === supply.name);
    expect(refill?.stacks).toBeGreaterThan(0);
    if (!refill) throw new Error('Baker supplied no refill');
    store.dispatch(removeItem(refill));
    store.dispatch(setFlag({ flag: 'openingBakingDone', value: 1 }));
    play(store, bakerTalk());
    expect(store.getState().inventory.items.some((item) => item.name === supply.name)).toBe(false);
  });

  it('the delivery prioritizes a perfect dumpling when both qualities are held and consumes only the chosen one', () => {
    const store = makeStore();
    store.dispatch(addQuest(festivalBakingQuest.name));
    expect(currentQuestStep(store, festivalBakingQuest).step?.kind).toBe('condition');
    store.dispatch(addItemBatch([festivalDumpling, perfectFestivalDumpling]));
    speak(store, festivalBakingQuest);
    const items = store.getState().inventory.items;
    expect(items.some((item) => item.name === festivalDumpling.name)).toBe(true);
    expect(items.some((item) => item.name === perfectFestivalDumpling.name)).toBe(false);
    expect(store.getState().gameData.flags.openingBakingDone).toBe(1);
  });

  it.each([simpleFusion, waitAction])(
    'the demonstration requires a mixed stance, then combat mastery, then mastery on $name without skipping its conversations',
    (craftingAction) => {
      const store = makeStore();
      preparePlayer(store);
      store.dispatch(addQuest(festivalTrainingQuest.name));
      speak(store, festivalTrainingQuest);
      const stanceGate = currentQuestStep(store, festivalTrainingQuest);
      expect(stanceGate.step?.kind).toBe('condition');
      store.dispatch(
        updatePlayer({
          ...store.getState().player.player,
          stances: [{ name: 'Practice', techniques: [qiBlock.name, qiPunch.name] }],
        }),
      );
      speak(store, festivalTrainingQuest);
      const combatGate = currentQuestStep(store, festivalTrainingQuest);
      expect(combatGate.step?.kind).toBe('condition');
      expect(combatGate.index).toBeGreaterThan(stanceGate.index);
      // A mastery on another technique cannot satisfy the instructor's request.
      store.dispatch(
        updatePlayer({
          ...store.getState().player.player,
          knownTechniques: [
            ...store.getState().player.player.knownTechniques,
            { name: qiRecovery.name, mastery: [{ name: 'Power', tier: 'mundane' }] },
          ],
        }),
      );
      expect(currentQuestStep(store, festivalTrainingQuest).index).toBe(combatGate.index);
      store.dispatch(
        updatePlayer({
          ...store.getState().player.player,
          knownTechniques: [
            { name: qiPunch.name, mastery: [{ name: 'Power', tier: 'mundane' }] },
            { name: qiBlock.name },
          ],
        }),
      );
      expect(currentQuestStep(store, festivalTrainingQuest).step?.kind).toBe('speakToCharacter');
      speak(store, festivalTrainingQuest);
      const craftingGate = currentQuestStep(store, festivalTrainingQuest);
      expect(craftingGate.step?.kind).toBe('condition');
      expect(store.getState().gameData.flags.openingTrainingDone).toBeUndefined();
      store.dispatch(
        updatePlayer({
          ...store.getState().player.player,
          craftingTechniques: [
            ...store.getState().player.player.craftingTechniques,
            { technique: waitAction.name },
          ],
        }),
      );
      expect(currentQuestStep(store, festivalTrainingQuest).index).toBe(craftingGate.index);
      store.dispatch(
        updatePlayer({
          ...store.getState().player.player,
          craftingTechniques: [
            { technique: craftingAction.name, mastery: [{ name: 'Stability', tier: 'mundane' }] },
          ],
        }),
      );
      speak(store, festivalTrainingQuest);
      expect(store.getState().gameData.flags.openingTrainingDone).toBe(1);
    },
  );

  it('the instructor restores enough qi for both mastery demonstrations when the player has exhausted it', () => {
    const store = makeStore();
    preparePlayer(store);
    store.dispatch(addQuest(festivalTrainingQuest.name));
    speak(store, festivalTrainingQuest);
    store.dispatch(
      updatePlayer({
        ...store.getState().player.player,
        qi: 0,
        stances: [{ name: 'Practice', techniques: [qiPunch.name, qiBlock.name] }],
      }),
    );
    speak(store, festivalTrainingQuest);
    const masteryCost = getMasteryQiCost(store.getState().player.player.realm);
    expect(store.getState().player.player.qi).toBeGreaterThanOrEqual(masteryCost);
    store.dispatch(
      updatePlayer({
        ...store.getState().player.player,
        qi: 0,
        knownTechniques: [{ name: qiBlock.name, mastery: [{ name: 'Power', tier: 'mundane' }] }],
      }),
    );
    speak(store, festivalTrainingQuest);
    expect(store.getState().player.player.qi).toBeGreaterThanOrEqual(masteryCost);
  });
});
