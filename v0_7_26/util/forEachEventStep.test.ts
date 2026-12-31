import { describe, it, expect } from 'vitest';
import { forEachEventStep } from './forEachEventStep';
import { EventStep } from '../types/event';

const textStep: EventStep = { kind: 'text', text: 'hello' };
const exitStep: EventStep = { kind: 'exit' };

function visited(steps: EventStep[]): string[] {
  const kinds: string[] = [];
  forEachEventStep(steps, (step) => kinds.push(step.kind));
  return kinds;
}

describe('forEachEventStep', () => {
  it('visits flat steps in order', () => {
    expect(visited([textStep, exitStep])).toEqual(['text', 'exit']);
  });

  it('descends into choice children and conditional branches', () => {
    const choice: EventStep = {
      kind: 'choice',
      choices: [
        { text: 'A', children: [textStep] },
        { text: 'B', children: [exitStep] },
      ],
    };
    const conditional: EventStep = {
      kind: 'conditional',
      branches: [{ condition: '1', children: [choice] }],
    };
    expect(visited([conditional])).toEqual(['conditional', 'choice', 'text', 'exit']);
  });

  it('descends into outcome lists it was never told about', () => {
    const combat: EventStep = {
      kind: 'combat',
      enemies: [],
      victory: [textStep],
      defeat: [exitStep],
    };
    expect(visited([combat])).toEqual(['combat', 'text', 'exit']);
  });

  it('leaves arrays that are not step lists alone', () => {
    const combat: EventStep = {
      kind: 'combat',
      // An enemy carries techniques whose effects have their own `kind` field.
      enemies: [
        {
          name: 'Dummy',
          image: '',
          imageScale: 1,
          realm: 'bodyForging',
          realmProgress: 'Early',
          difficulty: 'medium',
          battleLength: 'medium',
          stances: [{ name: 'atk', techniques: [] }],
          stanceRotation: [{ kind: 'single', stance: 'atk' }],
          rotationOverrides: [],
          drops: [],
        },
      ],
      victory: [],
      defeat: [],
    };
    expect(visited([combat])).toEqual(['combat']);
  });
});
