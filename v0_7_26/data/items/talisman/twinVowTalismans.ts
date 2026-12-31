import { RealTechniqueElement, elementToName, techniqueElements } from '../../../types/element';
import { TalismanItem } from '../../../types/item';
import { realmToTier, realms } from '../../../types/realm';
import { CombatStatistic, Scaling } from '../../../types/stat';
import { tr } from '../../../util/translation';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/talisman/twinVowTalismans.png';

import { createTwinVowChoice, getTwinVowName, vowSchools, twinVowRealms } from './twinVowChoices';

export interface TwinVowEntry {
  schools: [RealTechniqueElement, RealTechniqueElement];
  item: TalismanItem;
}

export const twinVowEntries: TwinVowEntry[] = [];
for (const [index, first] of vowSchools.entries()) {
  for (const second of vowSchools.slice(index + 1)) {
    let previous: TalismanItem | undefined;
    for (const realm of twinVowRealms) {
      const stats: Partial<Record<CombatStatistic, Scaling>> = {};
      for (const school of techniqueElements) {
        if (school === first || school === second) {
          stats[`${school}Boost`] = {
            value: 10 * realms.indexOf(realm),
            stat: undefined,
            upgradeKey: `${school}Boost`,
          };
        } else {
          stats[`${school}Disabled`] = { value: 1, stat: undefined };
        }
      }
      const name = `Twin Vow of ${elementToName[first]} and ${elementToName[second]}`;
      const firstBoostName = `${elementToName[first]} Boost`;
      const secondBoostName = `${elementToName[second]} Boost`;
      const item: TalismanItem = {
        kind: 'talisman',
        name: getTwinVowName(first, second, realm),
        actions: [
          {
            name: 'Change vowed schools',
            event: [
              {
                kind: 'text',
                text: 'You turn the jade rings until all six sets of glyphs are visible. Choose the two schools this talisman will permit while equipped. All other schools, including Neutral techniques, will be disabled.',
              },
              createTwinVowChoice(realm, (target) => [
                {
                  kind: 'replaceItem',
                  source: { name: getTwinVowName(first, second, realm) },
                  target: { name: target },
                },
              ]),
            ],
          },
        ],
        displayName: tr('Twin Vow of {first} and {second} ({tier})', {
          first: tr(elementToName[first], undefined, 'element'),
          second: tr(elementToName[second], undefined, 'element'),
          tier: realmToTier[realm],
        }),
        description:
          'Two jade rings turn inside a silver frame. As you pass qi through them, each ring lights a separate set of glyphs along the rim. You can turn the rings again to choose a different pair of schools.',
        icon,
        realm,
        rarity: 'incandescent',
        stacks: 1,
        valueTier: 0,
        upgradedFrom: previous,
        minimumPotential: realms.indexOf(realm) + 1,
        upgradeHarmonies: {
          resonance: harmonyStatUpgrade(`${first}Boost`, firstBoostName),
          inscription: harmonyStatUpgrade(`${second}Boost`, secondBoostName),
        },
        buffs: [
          {
            buff: { name, icon, canStack: false, stacks: 1, stats },
            buffStacks: { value: 1, stat: undefined },
          },
        ],
      };
      twinVowEntries.push({ schools: [first, second], item });
      previous = item;
    }
  }
}

export const twinVowTalismans = twinVowEntries.map((entry) => entry.item);

const fistBlossomMeridianOpeningEntry = twinVowEntries.find(
  (entry) =>
    entry.item.realm === 'meridianOpening' &&
    entry.schools.includes('fist') &&
    entry.schools.includes('blossom'),
);
if (!fistBlossomMeridianOpeningEntry) {
  throw new Error('Missing Fist and Blossom Twin Vow at Meridian Opening');
}

export const fistBlossomMeridianOpeningTwinVow = fistBlossomMeridianOpeningEntry.item;
