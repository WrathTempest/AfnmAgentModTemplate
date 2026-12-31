import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ArtefactEnchantment, EnchantmentMap } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';

import { createEnchantmentMap } from '../../../util/createEnchantmentMap';

export const enhancedBarrierEnchantments: ArtefactEnchantment[] = realms.flatMap(
  (realm): ArtefactEnchantment[] =>
    rarities.map((rarity): ArtefactEnchantment => ({
      kind: `enhancedBarrier_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'artefact',
      name: 'Enhanced Barrier',
      combatStats: {
        maxbarrier: Math.floor(
          getFlatHealth(realm, 'Early') * (0.2 + rarities.indexOf(rarity) * 0.05),
        ),
        barrierMitigation: (rarities.indexOf(rarity) + 1) * 2,
      },
    })),
);

export const artefactEnhancedBarrierEnchantmentMap: EnchantmentMap<ArtefactEnchantment> =
  createEnchantmentMap(enhancedBarrierEnchantments);
