import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ArtefactEnchantment } from '../../../types/item';
import { rarities } from '../../../types/rarity';
import { realms } from '../../../types/realm';

export const dropletBarrierEnchantments: ArtefactEnchantment[] = realms.flatMap(
  (realm): ArtefactEnchantment[] =>
    rarities.map((rarity): ArtefactEnchantment => ({
      kind: `dropletBarrierArtefact_${realm}_${rarity}`,
      realm: realm,
      rarity: rarity,
      itemKind: 'artefact',
      name: 'Qi-Circling Barrier',
      combatStats: {
        maxbarrier: Math.floor(
          getFlatHealth(realm, 'Early') * (0.2 + rarities.indexOf(rarity) * 0.05),
        ),
        barrierMitigation: rarities.indexOf(rarity) + 1,
      },
      restoredDroplets: 1,
    })),
);
