import { describe, expect, it } from 'vitest';
import { rootReducer } from '../store';
import type { StoredStance, StoredStyle } from '../types/entity';
import { migrateVersion } from './versionMigrator';

const legacyFirstStance = (name: string, position?: number): StoredStance => {
  const stance: StoredStance = { name, techniques: [] };
  Object.assign(stance, {
    stanceRule: {
      kind: 'first',
      ...(position === undefined ? {} : { position }),
    },
  });
  return stance;
};

describe('legacy first stance rule migration', () => {
  it('converts legacy opener rules in player stances and saved styles', async () => {
    const state = structuredClone(rootReducer(undefined, { type: '@@INIT' }));
    state.version.version = '0.7.25-d59a6f1';

    const currentStance = legacyFirstStance('Current opener');
    const styleStance = legacyFirstStance('Saved opener', 2);
    const style: StoredStyle = {
      id: 'saved-style',
      name: 'Saved style',
      stances: [styleStance],
    };
    state.player.player.stances = [currentStance];
    state.player.player.currentStyle = { ...style, id: 'current-style' };
    state.player.player.storedStyles = [style];

    const migrated = await migrateVersion(state, '0.7.25-d59a6f1');

    expect(migrated?.player.player.stances[0].stanceRule).toEqual({
      kind: 'opener',
      position: 0,
    });
    expect(migrated?.player.player.currentStyle?.stances[0].stanceRule).toEqual({
      kind: 'opener',
      position: 2,
    });
    expect(migrated?.player.player.storedStyles?.[0].stances[0].stanceRule).toEqual({
      kind: 'opener',
      position: 2,
    });
  });
});
