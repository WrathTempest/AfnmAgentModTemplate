import { LocalMapItem } from '../../../types/item';
import { Realm, realms, realmToTier } from '../../../types/realm';
import {
  bulwarkModifier,
  frenziedModifier,
  ancientModifier,
  herbModifier,
  twistedModifier,
  realmbreakerModifier,
} from '../../../util/localMapModifiers';
import scoutIcon from '../../../assets/item/map/scoutMap.png';
import bulwarkIcon from '../../../assets/item/map/bulwarkMap.png';
import frenziedIcon from '../../../assets/item/map/frenziedMap.png';
import ancientIcon from '../../../assets/item/map/ancientMap.png';
import herbIcon from '../../../assets/item/map/verdantMap.png';
import twistedIcon from '../../../assets/item/map/twistedMap.png';
import realmbreakerIcon from '../../../assets/item/map/realmbreakerMap.png';

const combatRealms = realms.filter((r) => r !== 'mundane');

export const scoutMaps: LocalMapItem[] = combatRealms.map((realm) => ({
  kind: 'local_map',
  name: `Scout Map (${realmToTier[realm]})`,
  description:
    'Travelling the world has been deadly, even back in the days of antiquity. An unwary wanderer can easily stumble into a pack or den of beasts, quickly losing their life to a deadly onslaught. Maps like these, therefore, are essentially to plotting a safe course through the wilds. Intrepid adventurers use them too for a different purpose. To seek out the thrill of a true fight.',
  icon: scoutIcon,
  stacks: 1,
  rarity: 'mundane',
  realm,
  encounterCount: { min: 9, max: 15 },
}));

export const bulwarkMaps: LocalMapItem[] = combatRealms.map((realm) => ({
  kind: 'local_map',
  name: `Bulwark Map (${realmToTier[realm]})`,
  description:
    'Beast dens that go uncleared long enough become entrenched. The creatures inside feed on the ambient qi, growing denser and harder to kill with each passing season. Whole stretches of farmland have been abandoned to such dens over the centuries, and without challenge could eventually lose the entire world to the reign of the beasts.',
  icon: bulwarkIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm,
  encounterCount: { min: 9, max: 15 },
  modifier: bulwarkModifier,
}));

export const frenziedMaps: LocalMapItem[] = combatRealms.map((realm) => ({
  kind: 'local_map',
  name: `Frenzied Map (${realmToTier[realm]})`,
  description:
    'Hunters working certain territories report that the beasts there hit far beyond what their size and age should account for. The strikes come faster, land harder, and keep coming long after the creature should have slowed. The phenomenon has been documented for centuries and no one has explained it satisfactorily, but constantly streams of cultivators searching for treasure provide new research that may finally explain the phenomenon.',
  icon: frenziedIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm,
  encounterCount: { min: 9, max: 15 },
  modifier: frenziedModifier,
}));

export const ancientMaps: LocalMapItem[] = combatRealms.map((realm) => ({
  kind: 'local_map',
  name: `Ancient Map (${realmToTier[realm]})`,
  description:
    'The oldest beasts in any region are rarely found on standard charts. They hold territories deep in the wilds, far from roads and settlements, and have been growing for longer than most cultivators have been alive. Whilst not quite the strength of a realmbreaker, they are still formidable opponents, and the rewards for defeating them are often worth the risk.',
  icon: ancientIcon,
  stacks: 1,
  rarity: 'empowered',
  realm,
  encounterCount: { min: 7, max: 13 },
  modifier: ancientModifier,
}));

/**
 * Celadon Flame Brewers variants. Beasts cluster around a stand of qi-dense
 * herbs, drawing strength from the ambient growth. The Celadon Flame offers
 * a premium for whoever clears the patch and returns the herbs intact.
 */
export const herbMaps: LocalMapItem[] = combatRealms.map((realm) => ({
  kind: 'local_map',
  name: `Verdant Map (${realmToTier[realm]})`,
  description:
    'A survey map from the Celadon Flame Brewers, marking groves where qi-dense herbs have grown thick enough to draw the attention of beasts. Clear the patch and the guild will buy whatever herbs you can carry out. Leave the herd in place too long and the herbs lose their potency, so the work is rarely a peaceful one.',
  icon: herbIcon,
  stacks: 1,
  rarity: 'qitouched',
  realm,
  encounterCount: { min: 8, max: 14 },
  modifier: herbModifier,
}));

/**
 * Falling Star Observatory variants. A large roaming herd of Twisted beasts,
 * warped by a recent star impact. The Observatory catalogues the herd in
 * exchange for a share of whatever shards they drop.
 */
export const twistedMaps: LocalMapItem[] = combatRealms.map((realm) => ({
  kind: 'local_map',
  name: `Twisted Map (${realmToTier[realm]})`,
  description:
    'A map drafted by the Falling Star Observatory, charting a roaming herd of Twisted beasts spawned by a recent star impact. The Observatory pays a bonus for every Twisted shard you bring back, but warns that the herd is far larger than usual. Do not expect to walk the same stretch twice without being noticed.',
  icon: twistedIcon,
  stacks: 1,
  rarity: 'empowered',
  realm,
  encounterCount: { min: 12, max: 20 },
  modifier: twistedModifier,
}));

/**
 * Realmbreaker variants. The beasts listed on this chart have all broken
 * through the realm ceiling. The chart is rare and burns out after a single
 * use, but the cores recovered from the herd are valuable to a wide range of
 * alchemists and crafters.
 */
export const realmbreakerMaps: LocalMapItem[] = combatRealms.map((realm) => ({
  kind: 'local_map',
  name: `Realmbreaker Map (${realmToTier[realm]})`,
  description:
    'A blood-marked chart pinned to a pillar somewhere in a far region, listing the lairs of a concentrated pack of Realmbreaker beasts. The cores they carry are worth more than the chart itself, and a number of factions quietly pay premiums for them. Bring friends. Bring talismans. Bring a way out.',
  icon: realmbreakerIcon,
  stacks: 1,
  rarity: 'resplendent',
  realm,
  encounterCount: { min: 6, max: 10 },
  modifier: realmbreakerModifier,
}));

const toMap = (arr: LocalMapItem[]) =>
  arr.reduce<Partial<Record<Realm, LocalMapItem>>>((acc, item) => {
    acc[item.realm] = item;
    return acc;
  }, {}) as Record<Realm, LocalMapItem>;

export const scoutMapByRealm = toMap(scoutMaps);
export const bulwarkMapByRealm = toMap(bulwarkMaps);
export const frenziedMapByRealm = toMap(frenziedMaps);
export const ancientMapByRealm = toMap(ancientMaps);
export const herbMapByRealm = toMap(herbMaps);
export const twistedMapByRealm = toMap(twistedMaps);
export const realmbreakerMapByRealm = toMap(realmbreakerMaps);

export const localMaps: LocalMapItem[] = [
  ...scoutMaps,
  ...bulwarkMaps,
  ...frenziedMaps,
  ...ancientMaps,
  ...herbMaps,
  ...twistedMaps,
  ...realmbreakerMaps,
];
