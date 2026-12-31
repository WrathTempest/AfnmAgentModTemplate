// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { lifeformMap, lifeforms } from '../data/life/forms/forms';
import type { ModAPI } from '../types/mod';
import { overrideLifeformVisuals } from './lifeformVisuals';

const forms: ModAPI['gameData']['lifeforms'] = lifeformMap;

it('layers visual overrides on the shared species without changing gameplay', () => {
  const form = forms.Peakling;
  const world = form.worldImages;
  if (!world) throw new Error('Expected Peakling world images');
  const original = { ...form };
  const female = { ...world.female };
  const male = { ...world.male };
  const patch = { image: 'idle.png', role: 'changed' };
  try {
    overrideLifeformVisuals(form.species, patch);
    overrideLifeformVisuals(form.species, {
      hitImage: { image: 'hit.png', scale: 2 },
      worldImages: { female: { portrait: 'portrait.png' } },
    });
    expect(lifeforms.find((entry) => entry.species === form.species)).toBe(form);
    expect(form.role).toBe(original.role);
    expect(form.image).toBe('idle.png');
    expect(form.hitImage).toEqual({ image: 'hit.png', scale: 2 });
    expect(world.female).toEqual({ ...female, portrait: 'portrait.png' });
    expect(world.male).toEqual(male);
  } finally {
    Object.assign(form, original);
    world.female = female;
  }
});

it('rejects missing targets before applying changes', () => {
  const image = forms.Dreamhuan.image;
  expect(() => overrideLifeformVisuals('constructor', {})).toThrow(/Unknown lifeform/);
  expect(() =>
    overrideLifeformVisuals('Dreamhuan', {
      image: 'idle.png',
      worldImages: { male: { image: 'male.png' } },
    }),
  ).toThrow(/no world images/);
  expect(forms.Dreamhuan.image).toBe(image);
});
