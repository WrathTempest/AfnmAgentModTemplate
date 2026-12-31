import { describe, expect, it } from 'vitest';
import { outerMaleSectDiscipleActor } from '../../sect/sectEventDiscipleActors';
import { sectBattleLifesavingQuest } from './bringThemHome';

describe('Bring Them Home disciple speaker', () => {
  it('uses a male outer sect disciple for the rescued companion', () => {
    const firstStep = sectBattleLifesavingQuest.steps[0];
    expect(firstStep.kind).toBe('event');
    if (firstStep.kind !== 'event') return;

    const discipleSpeeches = firstStep.event.steps.filter(
      (step) => step.kind === 'speech' && step.nameOverride === 'Sect Disciple',
    );

    expect(discipleSpeeches).toHaveLength(2);
    expect(discipleSpeeches.map((step) => step.kind === 'speech' && step.character)).toEqual([
      outerMaleSectDiscipleActor,
      outerMaleSectDiscipleActor,
    ]);
  });
});
