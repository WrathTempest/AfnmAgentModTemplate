import { describe, expect, it } from 'vitest';

import { realms } from '../../types/realm';
import type { ConditionalStep, SpeechStep } from '../../types/event';
import { evalExp } from '../../util/evalExpNoFloor';
import { shenHendaArenaTournament } from './shenHendaArenaTournament';
import { shenHendaArenaWins, shenHendaTournamentWins } from '../encounters/tournamentFlags';
import { shenHendaCityName } from '../locations/locationNames';
import { gateCalendarEvents } from '../../util/calendarEvents';

const ARENA_ENTERED_FLAG = 'shenHendaArena_tournament';
const BENCH_ENTERED_FLAG = 'shenHendaArena_bench';
const EVENT_MONTH = shenHendaArenaTournament.month;

const dialogueStep = shenHendaArenaTournament.event?.steps[1];
if (!dialogueStep || dialogueStep.kind !== 'conditional') {
  throw new Error('The open bracket event must keep its dialogue conditional as the second step');
}
const dialogueConditional: ConditionalStep = dialogueStep;

const realmIndexFlags = Object.fromEntries(realms.map((realm, index) => [realm, index]));

const baseFlags: Record<string, number> = {
  ...realmIndexFlags,
  realm: realms.indexOf('bodyForging'),
  month: EVENT_MONTH,
  [ARENA_ENTERED_FLAG]: 0,
  [BENCH_ENTERED_FLAG]: 0,
  [shenHendaArenaWins]: 0,
  [shenHendaTournamentWins]: 0,
};

type Dialogue = {
  text: string;
};

const selectDialogue = (flags: Record<string, number>): Dialogue => {
  const branch = dialogueConditional.branches.find(
    (candidate) => evalExp(candidate.condition, flags) !== 0,
  );
  if (!branch) {
    throw new Error('The open bracket dialogue conditional must select a branch');
  }

  const speech = branch.children.find(
    (child): child is SpeechStep => child.kind === 'speech',
  );
  if (!speech || typeof speech.text !== 'string') {
    throw new Error('The selected open bracket dialogue branch must contain plain speech');
  }

  return { text: speech.text };
};

const partialEntryCases = [
  {
    name: 'fighting card already signed',
    flags: { [ARENA_ENTERED_FLAG]: EVENT_MONTH },
    remainingOption: 'crafting at the benches',
  },
  {
    name: 'crafting card already signed',
    flags: { [BENCH_ENTERED_FLAG]: EVENT_MONTH },
    remainingOption: 'fighting on the sand',
  },
  {
    name: 'fighting card already signed after previous wins',
    flags: {
      [ARENA_ENTERED_FLAG]: EVENT_MONTH,
      [shenHendaArenaWins]: 3,
      [shenHendaTournamentWins]: 1,
    },
    remainingOption: 'crafting at the benches',
  },
  {
    name: 'crafting card already signed after previous wins',
    flags: {
      [BENCH_ENTERED_FLAG]: EVENT_MONTH,
      [shenHendaArenaWins]: 1,
      [shenHendaTournamentWins]: 3,
    },
    remainingOption: 'fighting on the sand',
  },
] as const;

describe('Shen Henda Open Bracket partial-entry dialogue (issue #8530)', () => {
  it.each(partialEntryCases)('offers only the remaining card when $name', (testCase) => {
    const dialogue = selectDialogue({ ...baseFlags, ...testCase.flags });

    expect(dialogue.text.toLowerCase()).toContain(testCase.remainingOption);
    expect(dialogue.text).not.toContain('Fighting on the sand, or crafting at the benches');
  });

  it('keeps the existing dialogue for players with neither or both cards signed', () => {
    const firstVisit = selectDialogue(baseFlags);
    expect(firstVisit.text).toContain('Fighting on the sand, or crafting at the benches');

    const bothCards = selectDialogue({
      ...baseFlags,
      [ARENA_ENTERED_FLAG]: EVENT_MONTH,
      [BENCH_ENTERED_FLAG]: EVENT_MONTH,
    });
    expect(bothCards.text).toContain('both pages');
  });

  it('is offered only while at least one card remains available this year', () => {
    const activeLocation = new Set([shenHendaCityName]);
    const currentMonthFlags = {
      ...baseFlags,
      [ARENA_ENTERED_FLAG]: EVENT_MONTH,
      [BENCH_ENTERED_FLAG]: EVENT_MONTH,
    };
    const nextMonthFlags = {
      ...currentMonthFlags,
      month: EVENT_MONTH + 1,
    };

    expect(gateCalendarEvents([shenHendaArenaTournament], activeLocation, baseFlags)).toContain(
      shenHendaArenaTournament,
    );
    expect(
      gateCalendarEvents([shenHendaArenaTournament], activeLocation, currentMonthFlags),
    ).not.toContain(shenHendaArenaTournament);
    expect(
      gateCalendarEvents([shenHendaArenaTournament], activeLocation, nextMonthFlags),
    ).toContain(shenHendaArenaTournament);
  });
});
