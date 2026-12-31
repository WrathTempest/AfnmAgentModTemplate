// @vitest-environment jsdom
import {
  troubadourBackground,
  beastSurvivorBackground,
  forgeOrphanBackground,
  gamblersDredgeBackground,
  alchemistsApprenticeBackground,
  herbTenderBackground,
  fallenNobleBackground,
  streetUrchinBackground,
} from '../childBackgrounds';
import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { rootReducer } from '../../store';
import { advanceEvent, pickChoice, startEvent } from '../../store/slices/event/eventSlice';
import { updatePlayer } from '../../store/slices/playerSlice';
import type { EventStep, PlayerEntity, Quest } from '../../types';
import { initialStartingStats } from '../../util/newGamePointBuy';
import { fadingClouds } from '../items/mount/fadingCloud';
import { wornCauldron } from '../items/cauldron/wornCauldron';
import { decayedDagger } from '../items/artefacts/decayedDagger';
import { rustedTalisman } from '../items/talisman/rustedTalisman';
import { tatteredPlateMail } from '../items/clothing/tatteredPlateMail';
import { festivalLocationId } from '../locations/locationNames';
import { shiaoGianMeetingTrigger } from '../events/shiaoGianMeeting';
import {
  festivalBakeryIntroduction,
  festivalShoppingQuest,
  festivalTrainingQuest,
  festivalLoreQuest,
  festivalTidaoQuest,
  festivalTournament,
} from './festivalQuests';

const conversation = (quest: Quest, index = 0): EventStep[] => {
  const step = quest.steps.filter((entry) => entry.kind === 'speakToCharacter')[index];
  if (!step) throw new Error('Missing festival conversation');
  return step.event;
};

const riverbankStep = festivalTidaoQuest.steps.find((step) => step.kind === 'event');
if (!riverbankStep) throw new Error('Missing riverbank event');

const play = (steps: EventStep[], player: Partial<PlayerEntity> = {}) => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (defaults) => defaults({ serializableCheck: false, immutableCheck: false }),
  });
  store.dispatch(
    updatePlayer({
      ...store.getState().player.player,
      physicalStats: { ...initialStartingStats },
      ...player,
    }),
  );
  store.dispatch(
    startEvent({
      player: store.getState().player.player,
      gameEvent: { location: festivalLocationId, steps },
    }),
  );
  let prompts = 0;
  for (let i = 0; i < 100; i++) {
    const state = store.getState();
    const step = state.gameEvent.eventStepStack.at(-1)?.[state.gameEvent.indexStack.at(-1) ?? -1];
    if (!step || step.kind === 'combat') {
      return {
        history: state.gameEvent.textHistory,
        prompts,
        inventory: state.inventory,
        flags: state.gameData.flags,
      };
    }
    if (step.kind === 'choice') {
      prompts++;
      store.dispatch(pickChoice(0));
    } else {
      store.dispatch(advanceEvent());
    }
  }
  throw new Error('Festival conversation did not finish');
};

const expectNativeVariant = (steps: EventStep[], player: Partial<PlayerEntity>) => {
  const ordinary = play(steps);
  const tailored = play(steps, player);
  expect(tailored.history).not.toEqual(ordinary.history);
  // References replace the existing moment without adding a callout, prompt, or reward.
  expect(tailored.history).toHaveLength(ordinary.history.length);
  expect(tailored.prompts).toBe(ordinary.prompts);
  expect(tailored.inventory).toEqual(ordinary.inventory);
  expect(tailored.flags).toEqual(ordinary.flags);
};

describe('backgrounds woven into festival activities (#11945)', () => {
  it.each([
    { name: forgeOrphanBackground.name, steps: festivalBakeryIntroduction },
    { name: alchemistsApprenticeBackground.name, steps: festivalBakeryIntroduction },
    { name: herbTenderBackground.name, steps: festivalBakeryIntroduction },
    { name: gamblersDredgeBackground.name, steps: conversation(festivalShoppingQuest) },
    { name: fallenNobleBackground.name, steps: conversation(festivalShoppingQuest) },
    { name: streetUrchinBackground.name, steps: conversation(festivalTrainingQuest) },
    { name: beastSurvivorBackground.name, steps: conversation(festivalTrainingQuest) },
    { name: troubadourBackground.name, steps: conversation(festivalLoreQuest).slice(0, 2) },
  ])('adapts the existing activity for $name', ({ name, steps }) => {
    expectNativeVariant(steps, { background: [name] });
  });

  it.each([
    { stat: 'digestion', steps: festivalBakeryIntroduction },
    { stat: 'meridians', steps: conversation(festivalTrainingQuest, 1) },
    { stat: 'dantian', steps: conversation(festivalTrainingQuest, 1) },
    { stat: 'muscles', steps: riverbankStep.event.steps },
    { stat: 'eyes', steps: festivalTournament },
    { stat: 'flesh', steps: festivalTournament },
  ])('shows high $stat through the activity', ({ stat, steps }) => {
    expectNativeVariant(steps, { physicalStats: { ...initialStartingStats, [stat]: 14 } });
  });

  it('uses equipped treasures in the relevant lessons and errands', () => {
    expectNativeVariant(festivalBakeryIntroduction, { cauldron: wornCauldron });
    expectNativeVariant(conversation(festivalTrainingQuest), { artefacts: [decayedDagger] });
    expectNativeVariant(conversation(festivalTrainingQuest, 1), { talismans: [rustedTalisman] });
    expectNativeVariant(festivalTournament, { clothing: tatteredPlateMail });
    expectNativeVariant(conversation(festivalShoppingQuest), { mount: fadingClouds[0] });
  });

  it('does not describe equipment the player has sold or unequipped', () => {
    const ordinary = play(festivalBakeryIntroduction);
    const sold = play(festivalBakeryIntroduction, { background: [wornCauldron.name] });
    expect(sold).toEqual(ordinary);
  });

  it.each(fadingClouds)(
    "adapts Shiao's greeting to $name without adding another exchange",
    (cloud) => {
      expectNativeVariant(shiaoGianMeetingTrigger.event.steps, { mount: cloud });
    },
  );
});
