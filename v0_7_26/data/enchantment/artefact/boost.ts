import { elementToName, techniqueElements } from '../../../types/element';
import { ArtefactEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';
import { tr } from '../../../util/translation';

export const boostEnchantments: ArtefactEnchantment[] = realms.flatMap(
  (realm): ArtefactEnchantment[] =>
    rarities.flatMap((rarity): ArtefactEnchantment[] =>
      techniqueElements
        .filter((e) => e !== 'none')
        .map((element) => ({
          kind: `boostMit_${element}_${realm}_${rarity}`,
          realm: realm,
          rarity: rarity,
          itemKind: 'artefact',
          name: `Attuned ${elementToName[element]} Barrier`,
          displayName: tr(`Attuned ${elementToName[element]} Barrier`),
          combatStats: {
            [`${element}Boost`]: rarities.indexOf(rarity) + 1 + realms.indexOf(realm),
            barrierMitigation: rarities.indexOf(rarity) + 1,
          },
        })),
    ),
);
