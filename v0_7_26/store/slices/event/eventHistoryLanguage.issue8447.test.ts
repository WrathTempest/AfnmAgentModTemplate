import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../..';
import { initEvent, advanceEvent } from './eventSlice';
import { setFlags } from '../gameDataSlice';
import type { EventStep, GameEvent } from '../../../types/event';
import type { PlayerEntity } from '../../../types/entity';
import { setGlobalTranslations, tr } from '../../../util/translation';
import { captureFlagVariables, resolveHistoryText } from '../../../util/eventHistoryText';

/**
 * Issue #8447: a player running the game in zh-CN saw Pi Lip's gift request
 * render in English while every other part of the screen (the choice buttons,
 * the item requirement line) was Chinese.
 *
 * The cause was that speech and text steps were translated at the moment they
 * were pushed onto `textHistory` and the resolved string was what got saved. A
 * player who started the event in English and then switched language was left
 * with a line frozen in the old language, because nothing re-ran the lookup.
 * Choice buttons escaped it only because `EventActionComponent` translates them
 * on every render.
 *
 * These drive a real store through the real `advanceEvent` thunk, so the whole
 * handler pipeline runs, then check what the line resolves to once the language
 * has changed underneath it.
 */

const GIFT_LINE =
  '"A gift? Well, I <i>have</i> been trying to get my hands on a <itm>{itemName}</itm> for a while, without much luck. You wouldn\'t be able to get me one, would you?"';
const GIFT_LINE_ZH =
  '“礼物？嗯，我<i>确实</i>一直想寻得一件<itm>{itemName}</itm>，却始终未能如愿。你可有门路能为我寻来一件？”';
const CAULDRON = 'Simplified Insertion Cauldron (I)';
const CAULDRON_ZH = '简化注灵炉（一）';

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

type Store = ReturnType<typeof makeStore>;

const start = (store: Store, steps: EventStep[], flags: Record<string, number> = {}) => {
  store.dispatch(setFlags(flags));
  const gameEvent: GameEvent = { location: 'Test Grounds', steps };
  store.dispatch(initEvent({ player: store.getState().player.player as PlayerEntity, gameEvent }));
  store.dispatch(advanceEvent());
};

const firstLine = (store: Store) => store.getState().gameEvent.textHistory[0];

let store: Store;

beforeEach(() => {
  setGlobalTranslations({});
  store = makeStore();
});

afterEach(() => {
  setGlobalTranslations({});
});

describe('event history follows a language change', () => {
  it('renders a speech line in the language selected after it was spoken', () => {
    // Spoken while the game is in English, exactly as the reporter's save was.
    start(store, [
      {
        kind: 'speech',
        character: 'Pi Lip',
        text: tr(GIFT_LINE, { itemName: CAULDRON }),
      },
    ]);

    const player = store.getState().player.player as PlayerEntity;
    expect(resolveHistoryText(firstLine(store).text, player)).toContain(CAULDRON);

    // The player switches to Chinese mid-event.
    setGlobalTranslations({ [GIFT_LINE]: GIFT_LINE_ZH, [CAULDRON]: CAULDRON_ZH });

    const rendered = resolveHistoryText(firstLine(store).text, player);
    expect(rendered).toBe(GIFT_LINE_ZH.replace('{itemName}', CAULDRON_ZH));
    expect(rendered).not.toContain(CAULDRON);
  });

  it('renders a text step in the language selected after it was shown', () => {
    start(store, [
      { kind: 'text', text: tr('A {beast} stirs in the mist.', { beast: 'Chasm Hound' }) },
    ]);

    setGlobalTranslations({
      'A {beast} stirs in the mist.': '雾中有一只{beast}在动。',
      'Chasm Hound': '裂隙猎犬',
    });

    const player = store.getState().player.player as PlayerEntity;
    expect(resolveHistoryText(firstLine(store).text, player)).toBe('雾中有一只裂隙猎犬在动。');
  });

  it('substitutes the player name and gender at render time', () => {
    start(store, [
      {
        kind: 'speech',
        character: 'Pi Lip',
        text: 'Well met, {forename}. Your {brother/sister} speaks highly of you.',
      },
    ]);

    const player = store.getState().player.player as PlayerEntity;
    const rendered = resolveHistoryText(firstLine(store).text, {
      ...player,
      sex: 'female',
      forename: 'Mei',
    });

    expect(rendered).toBe('Well met, Mei. Your sister speaks highly of you.');
  });

  it('pins the flag values a line quotes to when it was shown', () => {
    start(store, [{ kind: 'text', text: '<b>Depth</b>: {chasmLoops}' }], { chasmLoops: 3 });

    // Descending further moves the flag on; the line already shown must not.
    store.dispatch(setFlags({ chasmLoops: 9 }));

    const player = store.getState().player.player as PlayerEntity;
    expect(resolveHistoryText(firstLine(store).text, player)).toBe('<b>Depth</b>: 3');
  });

  it('keeps the flag placeholder in the key so the translated line still gets the value', () => {
    start(store, [{ kind: 'text', text: '<b>Depth</b>: {chasmLoops}' }], { chasmLoops: 3 });

    setGlobalTranslations({ '<b>Depth</b>: {chasmLoops}': '<b>深度</b>：{chasmLoops}' });

    const player = store.getState().player.player as PlayerEntity;
    expect(resolveHistoryText(firstLine(store).text, player)).toBe('<b>深度</b>：3');
  });
});

describe('captureFlagVariables', () => {
  it('leaves text alone when it quotes no flags', () => {
    const text = tr('A <itm>{itemName}</itm>, then.', { itemName: CAULDRON });
    expect(captureFlagVariables(text, { chasmLoops: 3 })).toBe(text);
  });

  it('does not let a flag shadow a translation variable of the same name', () => {
    const text = tr('You gained {amount} favour.', { amount: 'a great deal of' });

    const captured = captureFlagVariables(text, { amount: 7 });

    expect(
      resolveHistoryText(captured, { forename: '', surname: '', sex: 'male' } as PlayerEntity),
    ).toBe('You gained a great deal of favour.');
  });

  it('ignores gender pairs, which are not flag names', () => {
    const text = 'Your {brother/sister} waits outside.';
    expect(captureFlagVariables(text, { brother: 1, sister: 2 })).toBe(text);
  });
});
