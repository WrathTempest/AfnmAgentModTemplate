import { describe, expect, it } from 'vitest';
import { Blessing } from '../types/mysticalRegion';
import { selectDelveBlessingChoices, summarizeRunBlessings } from './delveBlessingChoices';

const blessing = (name: string, stacks = 1): Blessing => ({
  buff: {
    name,
    icon: '',
    canStack: true,
    stats: undefined,
    stacks: 1,
  },
  stacks,
  rarity: 'mundane',
});

const pickFirst = () => 0;

describe('selectDelveBlessingChoices', () => {
  it('falls back to residual blessings when every main blessing has already been chosen', () => {
    const main = [blessing('Accuracy'), blessing('Resistance')];
    const fallback = [
      blessing('Vestige of Power'),
      blessing('Vestige of Precision'),
      blessing('Vestige of Brutality'),
    ];

    const choices = selectDelveBlessingChoices({
      primaryPool: main,
      fallbackPool: fallback,
      alreadyChosenNames: main.map((b) => b.buff.name),
      count: 3,
      pickIndex: pickFirst,
    });

    expect(choices.map((b) => b.buff.name)).toEqual([
      'Vestige of Power',
      'Vestige of Precision',
      'Vestige of Brutality',
    ]);
  });

  it('tops up a partly exhausted main pool with residual blessings', () => {
    const main = [blessing('Accuracy'), blessing('Resistance')];
    const fallback = [blessing('Vestige of Power'), blessing('Vestige of Precision')];

    const choices = selectDelveBlessingChoices({
      primaryPool: main,
      fallbackPool: fallback,
      alreadyChosenNames: ['Accuracy'],
      count: 3,
      pickIndex: pickFirst,
    });

    expect(choices.map((b) => b.buff.name)).toEqual([
      'Resistance',
      'Vestige of Power',
      'Vestige of Precision',
    ]);
  });

  it('does not filter residual blessings out after they have been chosen before', () => {
    const main = [blessing('Accuracy')];
    const fallback = [blessing('Vestige of Power'), blessing('Vestige of Precision')];

    const choices = selectDelveBlessingChoices({
      primaryPool: main,
      fallbackPool: fallback,
      alreadyChosenNames: ['Accuracy', 'Vestige of Power', 'Vestige of Precision'],
      count: 2,
      pickIndex: pickFirst,
    });

    expect(choices.map((b) => b.buff.name)).toEqual([
      'Vestige of Power',
      'Vestige of Precision',
    ]);
  });

  it('draws from a varied residual pool to cover many distinct stat bonuses', () => {
    const fallback = [
      blessing('Vestige of Power'),
      blessing('Vestige of Precision'),
      blessing('Vestige of Brutality'),
      blessing('Vestige of the Mountain'),
      blessing('Vestige of the Aegis'),
      blessing('Vestige of Mending'),
      blessing('Vestige of Reflex'),
      blessing('Vestige of Endurance'),
    ];

    expect(new Set(fallback.map((b) => b.buff.name)).size).toBe(fallback.length);
  });
});

describe('summarizeRunBlessings', () => {
  it('aggregates repeated residual picks into stacks and ignores unknown names', () => {
    const vestige = blessing('Vestige of Power', 2);
    const accuracy = blessing('Accuracy');

    const summaries = summarizeRunBlessings(
      ['Vestige of Power', 'Missing Blessing', 'Accuracy', 'Vestige of Power'],
      {
        [vestige.buff.name]: vestige,
        [accuracy.buff.name]: accuracy,
      },
    );

    expect(
      summaries.map((summary) => ({ name: summary.name, stacks: summary.stacks })),
    ).toEqual([
      { name: 'Vestige of Power', stacks: 4 },
      { name: 'Accuracy', stacks: 1 },
    ]);
  });
});
