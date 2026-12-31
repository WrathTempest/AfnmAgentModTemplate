import { describe, expect, it } from 'vitest';
import { alchemyGuild } from '../data/guilds/alchemyGuild';
import { getFullItem } from '../util/getFullItem';
import { getUniqueGuildShopItems } from '../util/guildShopHelpers';

describe('guild rank unlock preview', () => {
  it('shows each same-name item once', () => {
    const items = getUniqueGuildShopItems(alchemyGuild.rankShop[2] ?? []);
    const names = items.map((item) => getFullItem(item).name);

    expect(names).toHaveLength(new Set(names).size);
    expect(names.filter((name) => name === 'Incandescent Pill Recovery (IV)')).toHaveLength(1);
  });
});
