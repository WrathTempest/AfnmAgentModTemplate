import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { isEventAtEnd } from '../../../screens/event/isEventAtEnd';
import { rootReducer } from '../../../store';
import { advanceEvent, pickChoice, startEvent } from '../../../store/slices/event/eventSlice';
import { setFlag, setFlags } from '../../../store/slices/gameDataSlice';
import { updateInventory } from '../../../store/slices/inventorySlice';
import { updatePlayer } from '../../../store/slices/playerSlice';
import { replaceSectState } from '../../../store/slices/sectSlice';
import { evalExp } from '../../../util/evalExpNoFloor';
import { getFlags } from '../../../util/getFlags';
import { t } from '../../../util/translation';
import { tidaoFeng } from '../../characters/tidaoFeng/tidaoFeng';
import { yichanFormationCoreGiven } from '../../characters/tidaoFeng/tidaoFengFlags';
import { yichanCoreLeftAlone } from '../../flags/eventFlags';
import { yichanFormationCore } from '../../items/pillarShards/pc/sources/yichanFormationCore';
import { nineMountainSectName } from '../../locations/locationNames';
import { tidaoFengBadPath, tidaoFengBadPathMonth } from '../../quests/questFlags';
import { triggeredEvents } from '../triggeredEvents';
import { tidaoFengBadPathEvent1Trigger } from './tidaoFengBadPathEvent1';
import { tidaoFengConfrontationTrigger as confrontation } from './tidaoFengConfrontation';

const setup = (month: number, realm: 'coreFormation' | 'lifeFlourishing' = 'coreFormation') => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (defaults) => defaults({ serializableCheck: false, immutableCheck: false }),
  });
  const { player } = store.getState();
  store.dispatch(updatePlayer({ ...player.player, realm }));
  store.dispatch(setFlags({ month, breakthroughcoreFormationEarly: 111 }));
  const flags = () => getFlags(store.getState(), {});
  const eligible = () => Boolean(evalExp(confrontation.trigger, flags()));
  const playConfrontation = (choice?: number) => {
    expect(eligible()).toBe(true);
    store.dispatch(
      startEvent({ player: store.getState().player.player, gameEvent: confrontation.event }),
    );
    for (let i = 0; i < 20; i++) {
      const { eventStepStack, indexStack } = store.getState().gameEvent;
      if (isEventAtEnd(eventStepStack, indexStack)) return;
      const current = eventStepStack.at(-1)?.[indexStack.at(-1) ?? 0];
      if (current?.kind === 'choice') {
        if (choice === undefined) throw new Error('Unexpected choice');
        store.dispatch(pickChoice(choice));
        choice = undefined;
      } else {
        store.dispatch(advanceEvent());
      }
    }
    throw new Error('The confrontation did not finish');
  };
  return { store, flags, eligible, playConfrontation };
};

describe('Tidao Feng confronts an overdue disciple (#16428)', () => {
  it('triggers at the sect from 24 months after Core Formation', () => {
    expect(triggeredEvents).toContain(confrontation);
    expect(confrontation.locations).toEqual([nineMountainSectName]);
    expect(confrontation.screens).toEqual(['location']);
    const { store, eligible } = setup(134);
    expect(eligible()).toBe(false);
    store.dispatch(setFlag({ flag: 'month', value: 135 }));
    expect(eligible()).toBe(true);
  });

  it.each(['coreDisciple', 'elder'] as const)(
    'takes the carried core and starts her breakthrough for a %s',
    (rank) => {
      const { store, flags, eligible, playConfrontation } = setup(135);
      store.dispatch(replaceSectState({ ...store.getState().sect, rank }));
      const core = { name: yichanFormationCore.name, stacks: 1 };
      store.dispatch(updateInventory({ ...store.getState().inventory, items: [core] }));
      playConfrontation();

      expect(store.getState().inventory.items).toHaveLength(0);
      const dialogue = store
        .getState()
        .gameEvent.textHistory.map((entry) => t(entry.text))
        .join(' ');
      expect(dialogue).toContain('snatches it');
      expect(dialogue.includes('welcoming you as a fellow sect Elder')).toBe(rank !== 'elder');
      expect(flags()[yichanFormationCoreGiven]).toBe(1);
      expect(flags().tidaoFengBreakthroughMonth).toBe(135);
      expect(flags()[tidaoFengBadPath]).toBeFalsy();
      expect(flags()[tidaoFengBadPathMonth]).toBeFalsy();
      const { defIndex } = store.getState().characters.characterData[tidaoFeng.name];
      expect(tidaoFeng.definitions[defIndex].condition).toBe(`${yichanFormationCoreGiven} == 1`);
      expect(eligible()).toBe(false);
    },
  );

  it('takes the stored core and finishes the breakthrough dialogue in the same event', () => {
    const { store, flags, eligible, playConfrontation } = setup(135);
    const core = { name: yichanFormationCore.name, stacks: 1 };
    store.dispatch(updateInventory({ ...store.getState().inventory, storage: [core] }));
    playConfrontation(0);

    expect(store.getState().inventory.storage).toHaveLength(0);
    expect(store.getState().inventory.items).toHaveLength(0);
    expect(flags()[yichanFormationCoreGiven]).toBe(1);
    expect(flags().tidaoFengBreakthroughMonth).toBe(135);
    expect(flags()[tidaoFengBadPath]).toBeFalsy();
    expect(eligible()).toBe(false);
  });

  it('leaves a stored core untouched and starts the bad path when the player stays silent', () => {
    const { store, flags, eligible, playConfrontation } = setup(135);
    const core = { name: yichanFormationCore.name, stacks: 1 };
    store.dispatch(updateInventory({ ...store.getState().inventory, storage: [core] }));
    playConfrontation(1);

    expect(store.getState().inventory.storage).toEqual([core]);
    expect(flags()[yichanFormationCoreGiven]).toBeFalsy();
    expect(flags()[tidaoFengBadPath]).toBe(1);
    expect(eligible()).toBe(false);
  });

  it('starts the bad path on return even at Life Flourishing after leaving the core behind', () => {
    const { store, flags, eligible, playConfrontation } = setup(1100, 'lifeFlourishing');
    store.dispatch(setFlag({ flag: yichanCoreLeftAlone, value: 1 }));
    store.dispatch(setFlag({ flag: 'breakthroughlifeFlourishingEarly', value: 1099 }));
    playConfrontation();

    expect(flags()[tidaoFengBadPath]).toBe(1);
    expect(flags()[tidaoFengBadPathMonth]).toBe(1100);
    const { defIndex } = store.getState().characters.characterData[tidaoFeng.name];
    expect(tidaoFeng.definitions[defIndex].condition).toBe(`${tidaoFengBadPath} == 1`);
    expect(eligible()).toBe(false);
    expect(evalExp(tidaoFengBadPathEvent1Trigger.trigger, flags())).toBeFalsy();
    store.dispatch(setFlag({ flag: 'month', value: 1107 }));
    expect(evalExp(tidaoFengBadPathEvent1Trigger.trigger, flags())).toBeTruthy();
  });
});
