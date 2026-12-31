import { describe, expect, it } from 'vitest';
import { buildStyleFromManual } from './buildStyleFromManual';
import type { ManualItem } from '../types';

/**
 * Regression coverage for issue #8370:
 *   "names dont match manual"
 *
 * When the player clicks "Use Style" on a manual, ManualPreview used to
 * build the StoredStyle without pinning autoName:false. The first
 * modifyStance dispatch then flipped currentStyle.autoName from undefined
 * back to true (via `currentStyle?.autoName ?? true`), which made
 * doUpdateStyle regenerate the style's name and the Stances tab showed a
 * freshly auto-generated style name instead of the manual's. The same
 * silent flip threatened every stance's autoName too. buildStyleFromManual
 * is the single place that pins both flags explicitly so the bug cannot
 * come back from a different code path.
 */

const buildManual = (): ManualItem => ({
  kind: 'manual',
  name: 'Raging Storm',
  realm: 'meridianOpening',
  icon: 'icon.png' as unknown as ManualItem['icon'],
  description: 'test',
  style: {
    name: 'Raging Storm',
    stances: [
      {
        name: 'Tearing Gale',
        stance: ['Gather Clouds', 'Wind Wall', 'Gather Clouds', 'Wind Cutter'],
      },
      {
        name: 'Raging Storm',
        stance: ['Gather Clouds', 'Gale Shroud', 'Lightning Strike', 'Lightning Strike'],
      },
    ],
  },
  stacks: 1,
  rarity: 'qitouched',
});

describe('buildStyleFromManual', () => {
  it('uses the manual style name verbatim', () => {
    const style = buildStyleFromManual(buildManual(), 'new-id');
    expect(style.name).toBe('Raging Storm');
  });

  it('uses the supplied id', () => {
    const style = buildStyleFromManual(buildManual(), 'the-supplied-id');
    expect(style.id).toBe('the-supplied-id');
  });

  it('pins the style autoName to false so the name is treated as custom', () => {
    const style = buildStyleFromManual(buildManual(), 'id');
    expect(style.autoName).toBe(false);
  });

  it('pins every stance autoName to false so the names are treated as custom', () => {
    const style = buildStyleFromManual(buildManual(), 'id');
    for (const stance of style.stances) {
      expect(stance.autoName).toBe(false);
    }
  });

  it('copies stance names from the manual', () => {
    const style = buildStyleFromManual(buildManual(), 'id');
    expect(style.stances.map((s) => s.name)).toEqual(['Tearing Gale', 'Raging Storm']);
  });

  it('copies stance techniques and rule from the manual', () => {
    const style = buildStyleFromManual(buildManual(), 'id');
    expect(style.stances[0].techniques).toEqual([
      'Gather Clouds',
      'Wind Wall',
      'Gather Clouds',
      'Wind Cutter',
    ]);
  });
});