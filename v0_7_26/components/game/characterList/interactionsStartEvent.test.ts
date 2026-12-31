import { describe, expect, it } from 'vitest';
import { configureStore, type Action, type Middleware } from '@reduxjs/toolkit';
import { rootReducer, type AppDispatch } from '../../../store';
import { createInitialSectState } from '../../../store/slices/sectSlice';
import {
  setBreakthroughInteractionDone,
  setDualCultivationCooldown,
  setSparCooldown,
} from '../../../store/slices/charactersSlice';
import {
  advanceEvent,
  completeDualCultivation,
  initEvent,
} from '../../../store/slices/event/eventSlice';
import { aeiMa } from '../../../data/characters/aeiMa/aeiMa';
import { freeCultivatorI } from '../../../data/characters/freeCultivators/freeCultivatorI';
import { heavenlySwordDiscipleMale } from '../../../data/characters/heavenlySword/heavenlySwordDiscipleMale';
import { jiaohuaLin } from '../../../data/characters/jiaohuaLin/jiaohuaLin';
import { jiaohuaLinChoker } from '../../../data/characters/jiaohuaLin/jiaohuaLinFlags';
import chokerSessionIdle from '../../../assets/npc/jiaohuaLinChoker-dual-cultivation.png';
import chokerSessionPain from '../../../assets/npc/jiaohuaLinChoker-dual-cultivation-pain.png';
import chokerSessionSatisfaction from '../../../assets/npc/jiaohuaLinChoker-dual-cultivation-satisfaction.png';
import { lingxiGian } from '../../../data/characters/lingxiGian/lingxiGian';
import { piLip } from '../../../data/characters/piLip/piLip';
import { ziLiang } from '../../../data/characters/ziLiang/ziLiang';
import { getDualCultivationPartnerVisuals, getSpeechImage } from '../../../util/getCharacterVisuals';
import { flag } from '../../../util/flag';
import { getRelPathFlag } from '../../../util/getRelPathFlag';
import { getRealmQi } from '../../../util/getMaxQi';
import { buildGeneratedSectCharacter } from '../../../util/sectWorldCharacters';
import type {
  Character,
  CharacterRelationshipDefinition,
  CharacterState,
  CompanionCharacterDefinition,
} from '../../../types/character';
import type { PlayerEntity } from '../../../types/entity';
import { t } from '../../../util/translation';

import { addTalkInteraction } from './addTalkInteraction';
import { addSparInteraction } from './addSparInteraction';
import { addDualCultivationInteraction } from './addDualCultivationInteraction';
import type { CharacterInteraction } from './types';

/**
 * Regression tests for the character-list interactions, which were all built on
 * the broken `dispatch(initEvent(...)); dispatch(advanceEvent());` pair.
 *
 * When an event is already active, `initEvent` silently refuses to overwrite
 * it, but the unconditional `advanceEvent()` still ran and advanced the WRONG
 * (already-active) event, while the interaction's own side-effect (breakthrough
 * flag, spar cooldown, dual-cultivation cooldown) fired against an event that
 * never started. The player saw the wrong text and lost the interaction.
 *
 * Each test drives the REAL interaction builder against a REAL store with an
 * event already in flight, fires the button's onClick, and asserts that the
 * active event did not move and the side-effect did not fire.
 */

const player = {
  forename: 'Test',
  surname: 'Player',
  injured: false,
  stances: [],
} as unknown as PlayerEntity;

const selected = { name: 'Some Person' } as unknown as Character;

const characterData = {
  doneBreakthroughInteraction: false,
  sparCooldown: 0,
  dualCultivationCooldown: 0,
} as unknown as CharacterState;

const makeHarness = () => {
  const dispatched: Action[] = [];
  const record: Middleware = () => (next) => (action) => {
    dispatched.push(action as Action);
    return next(action);
  };

  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }).concat(record),
  });

  return { store, dispatched, dispatch: store.dispatch as AppDispatch };
};

/** Puts an unrelated event in flight, exactly as a mid-conversation player has. */
const startOtherEvent = (store: ReturnType<typeof makeHarness>['store']) => {
  store.dispatch(
    initEvent({
      player,
      gameEvent: {
        location: 'Elsewhere',
        steps: [
          { kind: 'text', text: 'The other event, already running.' },
          { kind: 'text', text: 'Its second step, which must not be reached.' },
        ],
      },
    }),
  );
};

const historyText = (store: ReturnType<typeof makeHarness>['store']): string =>
  store
    .getState()
    .gameEvent.textHistory.map((h) => t(h.text))
    .join('\n');

const clickOnly = (interactions: CharacterInteraction[]) => {
  expect(interactions).toHaveLength(1);
  interactions[0].onClick();
};

it('keeps Jiaohua’s choker in sync between speech and dual cultivation', () => {
  const dom = getRelPathFlag(jiaohuaLin.name, 'dom');
  const index = `${flag(jiaohuaLin.name)}_relationshipIndex`;
  const visuals = (flags: Record<string, number>) =>
    getDualCultivationPartnerVisuals(jiaohuaLin, flags, { turn: 0 });
  const ordinary = visuals({ devMode: 1, [dom]: 1, [index]: 0 });
  expect(ordinary.image).toBe(jiaohuaLin.dualCultivationImageOverrides?.[0].image);
  expect(visuals({ patreon: 1, [index]: 2 })).toEqual(ordinary);

  const chokerStates: Record<string, number>[] = [
    { [jiaohuaLinChoker]: 1 },
    { [dom]: 1, [index]: 1 },
  ];
  for (const flags of chokerStates) {
    expect(getSpeechImage(jiaohuaLin, flags, 'blushing')).toBe(
      jiaohuaLin.imageOverride?.[0].poses?.blushing,
    );
    expect(visuals(flags).image).toBe(jiaohuaLin.imageOverride?.[0].image);
    for (const build of ['devMode', 'patreon']) {
      expect(visuals({ ...flags, [build]: 1 })).toEqual({
        image: chokerSessionIdle,
        receivingImages: { pain: chokerSessionPain, satisfaction: chokerSessionSatisfaction },
      });
    }
  }
});

const partnerSessions = [aeiMa, jiaohuaLin, lingxiGian, piLip, ziLiang].flatMap((partner) =>
  Object.values(partner.relationshipPaths ?? {})
    .flat()
    .filter((relationship) => relationship.dualCultivation)
    .map((relationship) => ({ partner, relationship })),
);

describe.each(partnerSessions)('$partner.name as $relationship.name', ({ partner, relationship }) => {
  it.each([true, false])('blushes on entry and return with success=%s', (success) => {
    const { store, dispatch } = makeHarness();
    const interactions: CharacterInteraction[] = [];
    addDualCultivationInteraction(
      characterData,
      relationship,
      interactions,
      partner,
      'Here',
      player,
      dispatch,
      () => {},
    );
    clickOnly(interactions);
    const history = () => store.getState().gameEvent.textHistory;
    expect(history().at(-1)).toMatchObject({ character: partner.name, pose: 'blushing' });

    store.dispatch(advanceEvent());
    expect(store.getState().dualCultivation.partner?.character).toBe(partner.name);
    expect(partner.poses?.blushing).toBeDefined();
    const sessionArt = partner.dualCultivationImageOverrides?.[0];
    expect(sessionArt?.image).toBeDefined();
    for (const turn of [0, 1, 2]) {
      const locals = {
        turn,
        dualCultivationSucceeded: Number(turn === 2 && success),
        dualCultivationFailed: Number(turn === 2 && !success),
      };
      expect(getDualCultivationPartnerVisuals(partner, {}, locals).image).toBe(partner.image);
      for (const flags of [{ devMode: 1, patreon: 0 }, { devMode: 0, patreon: 1 }]) {
        expect(getDualCultivationPartnerVisuals(partner, flags, locals)).toEqual({
          image: sessionArt?.image,
          receivingImages: sessionArt?.receivingImages,
        });
      }
    }

    const beforeReturn = history().length;
    store.dispatch(completeDualCultivation(success));
    // Rewards or narration can precede the partner's reply.
    for (let i = 0; i < 5 && !history().at(-1)?.character; i++) {
      store.dispatch(advanceEvent());
    }
    expect(history().length).toBeGreaterThan(beforeReturn);
    expect(history().at(-1)).toMatchObject({ character: partner.name, pose: 'blushing' });
  });
});

describe('sparring victory qi', () => {
  const sect = createInitialSectState();
  const world = sect.worldDisciples?.[0];
  const disciple = sect.disciples.find((entry) => entry.id === world?.discipleId);
  if (!world || !disciple) throw new Error('Missing world disciple');

  it.each([
    { partner: freeCultivatorI, divisor: 10 },
    { partner: buildGeneratedSectCharacter(disciple, world), divisor: 10 },
    { partner: heavenlySwordDiscipleMale, divisor: 10 },
    { partner: aeiMa, divisor: 2 },
    { partner: { ...freeCultivatorI, name: 'Renamed opponent' }, divisor: 10 },
    { partner: { ...aeiMa, name: 'freeCultivatorNamed' }, divisor: 2 },
  ])('awards 1/$divisor of the old reward for $partner.name', ({ partner, divisor }) => {
    const def = partner.definitions.find(
      (entry) => entry.kind !== 'enemy' && entry.sparInteraction?.length,
    );
    if (!def || def.kind === 'enemy') throw new Error('Missing sparring definition');

    const { dispatched, dispatch } = makeHarness();
    const interactions: CharacterInteraction[] = [];
    addSparInteraction(def, characterData, interactions, partner, 'Here', {}, player, dispatch, () => {}, {
      setCooldown: () => {},
    });
    clickOnly(interactions);

    const steps = dispatched.find(initEvent.match)?.payload.gameEvent.steps;
    const fight = steps?.find((step) => step.kind === 'fightCharacter');
    const oldReward = Math.floor(getRealmQi(def.realm, def.realmProgress) * 0.3);
    expect(fight?.victory[0]).toEqual({ kind: 'qi', amount: String(Math.floor(oldReward / divisor)) });
  });
});

describe('character interactions do not clobber an active event', () => {
  it('addTalkInteraction leaves the active event alone and keeps the breakthrough talk available', () => {
    const { store, dispatched, dispatch } = makeHarness();
    startOtherEvent(store);

    const def = {
      kind: 'companion',
      breakthroughInteraction: {
        condition: '1',
        event: [{ kind: 'text', text: 'The talk that should not start yet.' }],
      },
    } as unknown as CompanionCharacterDefinition;

    const interactions: CharacterInteraction[] = [];
    addTalkInteraction(def, characterData, interactions, selected, 'Here', {}, player, dispatch, () => {});
    clickOnly(interactions);

    // The already-running event must not have been advanced onto its first step.
    expect(historyText(store)).toBe('');
    expect(store.getState().gameEvent.gameEvent?.location).toBe('Elsewhere');
    // The one-shot breakthrough talk must still be available to click again.
    expect(dispatched.some(setBreakthroughInteractionDone.match)).toBe(false);
  });

  it('addSparInteraction leaves the active event alone and does not burn the spar cooldown', () => {
    const { store, dispatched, dispatch } = makeHarness();
    startOtherEvent(store);

    const def = {
      kind: 'companion',
      realm: 'bodyForging',
      realmProgress: 0,
      sparInteraction: [
        {
          condition: '1',
          introSteps: [{ kind: 'text', text: 'A spar that should not start yet.' }],
          victorySteps: [],
          defeatSteps: [],
          cooldown: 6,
        },
      ],
    } as unknown as CompanionCharacterDefinition;

    const interactions: CharacterInteraction[] = [];
    addSparInteraction(def, characterData, interactions, selected, 'Here', {}, player, dispatch, () => {});
    clickOnly(interactions);

    expect(historyText(store)).toBe('');
    expect(store.getState().gameEvent.gameEvent?.location).toBe('Elsewhere');
    expect(dispatched.some(setSparCooldown.match)).toBe(false);
  });

  it('addDualCultivationInteraction leaves the active event alone and does not burn the cooldown', () => {
    const { store, dispatched, dispatch } = makeHarness();
    startOtherEvent(store);

    const relDef = {
      dualCultivation: {
        condition: '1',
        traits: [],
        intro: [{ kind: 'text', text: 'A session that should not start yet.' }],
        success: [],
        failure: [],
      },
    } as unknown as CharacterRelationshipDefinition;

    const interactions: CharacterInteraction[] = [];
    addDualCultivationInteraction(
      characterData,
      relDef,
      interactions,
      selected,
      'Here',
      player,
      dispatch,
      () => {},
    );
    clickOnly(interactions);

    expect(historyText(store)).toBe('');
    expect(store.getState().gameEvent.gameEvent?.location).toBe('Elsewhere');
    expect(dispatched.some(setDualCultivationCooldown.match)).toBe(false);
  });
});

describe('character interactions still work when no event is active', () => {
  it('addTalkInteraction starts the talk and marks the breakthrough interaction done', () => {
    const { store, dispatched, dispatch } = makeHarness();

    const def = {
      kind: 'companion',
      breakthroughInteraction: {
        condition: '1',
        event: [{ kind: 'text', text: 'The talk runs.' }],
      },
    } as unknown as CompanionCharacterDefinition;

    const interactions: CharacterInteraction[] = [];
    addTalkInteraction(def, characterData, interactions, selected, 'Here', {}, player, dispatch, () => {});
    clickOnly(interactions);

    expect(store.getState().gameEvent.gameEvent?.location).toBe('Here');
    // advanceEvent ran: the first step was played into the history.
    expect(historyText(store)).toContain('The talk runs.');
    expect(dispatched.some(setBreakthroughInteractionDone.match)).toBe(true);
  });

  it('addDualCultivationInteraction starts the session and sets the cooldown', () => {
    const { store, dispatched, dispatch } = makeHarness();

    const relDef = {
      dualCultivation: {
        condition: '1',
        traits: [],
        intro: [{ kind: 'text', text: 'The session runs.' }],
        success: [],
        failure: [],
      },
    } as unknown as CharacterRelationshipDefinition;

    const interactions: CharacterInteraction[] = [];
    addDualCultivationInteraction(
      characterData,
      relDef,
      interactions,
      selected,
      'Here',
      player,
      dispatch,
      () => {},
    );
    clickOnly(interactions);

    expect(store.getState().gameEvent.gameEvent?.location).toBe('Here');
    expect(historyText(store)).toContain('The session runs.');
    expect(dispatched.some(setDualCultivationCooldown.match)).toBe(true);
  });
});
