import { Enchantment } from '../types/item';
import { rarityToNameOnly } from '../types/rarity';
import { realmToTier } from '../types/realm';
import { TranslatableString } from '../types/translatable';
import { tr } from './translation';

/**
 * Composed display title for an enchantment, e.g. "Seeping Shield (Incandescent VI)".
 * Deferred: resolve with t() at render time.
 *
 * The name leads and the rarity sits in a trailing parenthetical label. The rarity word
 * is translated standalone, with no knowledge of the enchantment name it accompanies, so
 * in gendered languages a leading rarity adjective cannot agree with the noun it would
 * modify (Polish shipped "Rozżarzony Przesiąkająca Tarcza", masculine adjective on a
 * feminine noun). A parenthetical label needs no grammatical agreement in any language.
 */
export const getEnchantmentDisplayName = (
  enchantment: Pick<Enchantment, 'name' | 'displayName' | 'rarity' | 'realm'>,
): TranslatableString =>
  tr(
    '{enchantment_name} ({rarityToNameOnly_enchantment_rarity} {realmToTier_enchantment_realm_})',
    {
      enchantment_name: enchantment.displayName ?? enchantment.name,
      rarityToNameOnly_enchantment_rarity: tr(rarityToNameOnly[enchantment.rarity], {}, 'rarity'),
      realmToTier_enchantment_realm_: realmToTier[enchantment.realm],
    },
  );
