import { expect, test, describe } from 'vitest';
import { substituteTextVariables } from './substituteTextVariables';

test('handles gender variables', () => {
  expect(
    substituteTextVariables(
      '{He/She} is a good {man/woman}',
      {
        sex: 'male',
        forename: '',
        surname: '',
      } as any,
      {},
    ),
  ).toBe('He is a good man');
  expect(
    substituteTextVariables(
      '{He/She} is a good {man/woman}',
      {
        sex: 'female',
        forename: '',
        surname: '',
      } as any,
      {},
    ),
  ).toBe('She is a good woman');
  expect(
    substituteTextVariables(
      "{sir/ma'am}",
      {
        sex: 'female',
        forename: '',
        surname: '',
      } as any,
      {},
    ),
  ).toBe("ma'am");
});

test('handles Unicode gender variables (Thai, Cyrillic, etc.)', () => {
  // Thai: ชาย = male, หญิง = female
  expect(
    substituteTextVariables(
      'ศิษย์พี่{ชาย/หญิง}',
      {
        sex: 'male',
        forename: '',
        surname: '',
      } as any,
      {},
    ),
  ).toBe('ศิษย์พี่ชาย');
  expect(
    substituteTextVariables(
      'ศิษย์พี่{ชาย/หญิง}',
      {
        sex: 'female',
        forename: '',
        surname: '',
      } as any,
      {},
    ),
  ).toBe('ศิษย์พี่หญิง');

  // Russian: брат = brother, сестра = sister
  expect(
    substituteTextVariables(
      'Старший {брат/сестра}!',
      {
        sex: 'male',
        forename: '',
        surname: '',
      } as any,
      {},
    ),
  ).toBe('Старший брат!');
});

describe('flag variable substitution', () => {
  const player = { sex: 'male', forename: 'Wei', surname: 'Chen' } as any;

  test('substitutes a single flag', () => {
    expect(substituteTextVariables('Count: {kills}', player, { kills: 5 })).toBe('Count: 5');
  });

  test('substitutes multiple distinct flags', () => {
    const result = substituteTextVariables('{a} + {b} = {c}', player, { a: 1, b: 2, c: 3 });
    expect(result).toBe('1 + 2 = 3');
  });

  test('substitutes a flag that appears multiple times', () => {
    const result = substituteTextVariables('{n} and {n}', player, { n: 7 });
    expect(result).toBe('7 and 7');
  });

  test('leaves unknown flag placeholders unchanged', () => {
    const result = substituteTextVariables('Hello {unknown}', player, {});
    expect(result).toBe('Hello {unknown}');
  });

  test('flag value of 0 is substituted', () => {
    expect(substituteTextVariables('Lives: {lives}', player, { lives: 0 })).toBe('Lives: 0');
  });
});

describe('name substitution', () => {
  test('substitutes {forename}', () => {
    const player = { sex: 'male', forename: 'Wei ', surname: 'Chen' } as any;
    expect(substituteTextVariables('Hello {forename}!', player, {})).toBe('Hello Wei!');
  });

  test('substitutes {surname}', () => {
    const player = { sex: 'male', forename: 'Wei', surname: 'Chen ' } as any;
    expect(substituteTextVariables('Hello {surname}!', player, {})).toBe('Hello Chen!');
  });

  test('substitutes {fullname}', () => {
    const player = { sex: 'male', forename: ' Wei ', surname: ' Chen ' } as any;
    expect(substituteTextVariables('{fullname}', player, {})).toBe('Wei Chen');
  });

  test('forename with whitespace is trimmed', () => {
    const player = { sex: 'male', forename: '  Mei  ', surname: 'Li' } as any;
    expect(substituteTextVariables('{forename}', player, {})).toBe('Mei');
  });

  test('substitutes multiple name placeholders in one string', () => {
    const player = { sex: 'male', forename: 'Wei', surname: 'Chen' } as any;
    const result = substituteTextVariables('{forename} of clan {surname}', player, {});
    expect(result).toBe('Wei of clan Chen');
  });

  test('{surname} falls back to forename when surname is blank', () => {
    const player = { sex: 'male', forename: 'Wei', surname: '' } as any;
    expect(substituteTextVariables('Hello {surname}!', player, {})).toBe('Hello Wei!');
  });

  test('{fullname} is just forename when surname is blank', () => {
    const player = { sex: 'male', forename: 'Wei', surname: '' } as any;
    expect(substituteTextVariables('{fullname}', player, {})).toBe('Wei');
  });

  test('name placeholders are matched case-insensitively', () => {
    const player = { sex: 'male', forename: 'Wei', surname: 'Chen' } as any;
    expect(substituteTextVariables('{Forename}', player, {})).toBe('Wei');
    expect(substituteTextVariables('{FORENAME}', player, {})).toBe('Wei');
    expect(substituteTextVariables('{Surname}', player, {})).toBe('Chen');
    expect(substituteTextVariables('{FullName}', player, {})).toBe('Wei Chen');
  });
});

describe('combined substitutions', () => {
  test('gender and flag substitution together', () => {
    const player = { sex: 'female', forename: 'Mei', surname: 'Li' } as any;
    const result = substituteTextVariables('{He/She} killed {kills} enemies.', player, {
      kills: 3,
    });
    expect(result).toBe('She killed 3 enemies.');
  });

  test('name and flag substitution together', () => {
    const player = { sex: 'male', forename: 'Wei', surname: 'Chen' } as any;
    const result = substituteTextVariables('{forename} has {score} points.', player, {
      score: 100,
    });
    expect(result).toBe('Wei has 100 points.');
  });
});
