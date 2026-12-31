import { describe, expect, it } from 'vitest';
import { mergeModLists } from './modConfig';

describe('local mod path migration', () => {
  it('preserves disabled state and ordering when local paths become absolute', () => {
    const localPath = 'C:\\Games\\AFNM\\mods/example.zip';
    const entries = mergeModLists(
      [localPath],
      { mods: [{ path: './mods/example.zip', enabled: false, order: 3 }] },
      undefined,
      [localPath],
    );
    expect(entries).toEqual([{ path: localPath, enabled: false, order: 3 }]);
  });

  it('does not apply local preferences to Workshop mods with the same filename', () => {
    const workshopPath = '/steam/workshop/123/example.zip';
    const entries = mergeModLists([workshopPath], {
      mods: [{ path: './mods/example.zip', enabled: false, order: 3 }],
    });
    expect(entries[0]).toMatchObject({ path: workshopPath, enabled: true });
  });
});
