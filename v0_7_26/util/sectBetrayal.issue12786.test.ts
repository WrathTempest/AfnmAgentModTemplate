import { describe, expect, it } from 'vitest';
import { rootReducer } from '../store';
import { createInitialSectState, createSectSimulationContext } from '../store/slices/sectSlice';
import {
  tidaoFengBadPath,
  tidaoFengBadPathMonth,
  tidaoFengDefeated,
  tidaoFengFinalQuestAvailable,
} from '../data/quests/questFlags';
import { simulateSectPopulationToMonth } from './sectSimulation';
import { buildSectHistory } from './sectHistory';
import { describeSectHistory } from './sectHistoryDescription';

const betrayalContext = { tidaoFengBetrayalAfterMonth: 1066 * 12 };

describe('Tidao Feng betrayal population losses', () => {
  it.each<{ flags: Record<string, number>; active: boolean }>([
    { flags: {}, active: false },
    { flags: { [tidaoFengBadPath]: 1 }, active: true },
    {
      flags: { [tidaoFengBadPath]: 1, [tidaoFengFinalQuestAvailable]: 1 },
      active: true,
    },
    { flags: { [tidaoFengBadPath]: 1, [tidaoFengDefeated]: 1 }, active: false },
  ])('derives the drain from the route flags $flags', ({ flags, active }) => {
    const state = structuredClone(rootReducer(undefined, { type: '@@INIT' }));
    state.gameData.flags = { ...flags, [tidaoFengBadPathMonth]: 1 };
    expect(createSectSimulationContext(state).tidaoFengBetrayalAfterMonth).toBe(
      active ? betrayalContext.tidaoFengBetrayalAfterMonth : undefined,
    );
  });

  it('adds actual lower-disciple losses and readable death reports while preserving authored members', () => {
    const ordinary = createInitialSectState();
    const betrayal = structuredClone(ordinary);
    const authoredMembers = structuredClone(betrayal.authoredMembers);
    const at = { year: 1066, month: 12 };

    simulateSectPopulationToMonth(ordinary, at);
    simulateSectPopulationToMonth(betrayal, at, betrayalContext);

    expect(betrayal.disciples.length).toBeLessThan(ordinary.disciples.length);
    expect(ordinary.populationEvents.some((event) => event.deathCause === 'mysterious')).toBe(
      false,
    );
    const deaths = betrayal.populationEvents.filter((event) => event.deathCause === 'mysterious');
    expect(deaths.length).toBeGreaterThan(0);
    for (const death of deaths) {
      expect(death.kind).toBe('died');
      expect(death.fromRank).not.toBe('coreDisciple');
      expect(betrayal.disciples.some((disciple) => disciple.id === death.discipleId)).toBe(false);
      expect(
        betrayal.missingDisciples?.some(({ disciple }) => disciple.id === death.discipleId),
      ).toBe(false);
      const entry = buildSectHistory(betrayal, 'Player').find((entry) => entry.id === death.id);
      if (!entry) throw new Error('Missing mysterious death in registry history');
      const description = describeSectHistory(entry);
      expect(description).toContain(death.discipleName);
      expect(description).not.toMatch(/[{};]/);
      expect(description).not.toContain('Tidao Feng');
    }
    expect(betrayal.authoredMembers).toEqual(authoredMembers);
  });

  it('matches monthly simulation to catch-up and remains idempotent after reloading', () => {
    const monthly = createInitialSectState();
    const batched = structuredClone(monthly);
    for (let month = 2; month <= 12; month += 1) {
      simulateSectPopulationToMonth(monthly, { year: 1066, month }, betrayalContext);
    }
    simulateSectPopulationToMonth(batched, { year: 1066, month: 12 }, betrayalContext);
    expect(batched).toEqual(monthly);
    const reloaded = structuredClone(batched);
    simulateSectPopulationToMonth(reloaded, { year: 1066, month: 12 }, betrayalContext);
    expect(reloaded).toEqual(batched);
  });

  it('stops adding mysterious deaths after the route is resolved and retains past reports', () => {
    const state = createInitialSectState();
    simulateSectPopulationToMonth(state, { year: 1066, month: 6 }, betrayalContext);
    const deaths = state.populationEvents.filter((event) => event.deathCause === 'mysterious');
    expect(deaths.length).toBeGreaterThan(0);

    simulateSectPopulationToMonth(state, { year: 1066, month: 12 }, {});
    expect(state.populationEvents.filter((event) => event.deathCause === 'mysterious')).toEqual(
      deaths,
    );
  });

  it('does not backfill mysterious deaths before the betrayal when catching up an older save', () => {
    const ordinary = createInitialSectState();
    const betrayal = structuredClone(ordinary);
    const context = { tidaoFengBetrayalAfterMonth: 1066 * 12 + 5 };
    const at = { year: 1066, month: 6 };
    simulateSectPopulationToMonth(ordinary, at);
    simulateSectPopulationToMonth(betrayal, at, context);
    expect(betrayal).toEqual(ordinary);
    simulateSectPopulationToMonth(betrayal, { year: 1066, month: 12 }, context);
    const deaths = betrayal.populationEvents.filter((event) => event.deathCause === 'mysterious');
    expect(deaths.length).toBeGreaterThan(0);
    expect(deaths.every((event) => event.at.month > 6)).toBe(true);
  });
});
