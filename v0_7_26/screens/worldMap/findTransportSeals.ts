import { itemMap } from '../../data/items/items';
import type { ItemDesc } from '../../types/item';

/** Travel needs a seal's kind/destination and held count, not a hydrated item. */
export function findTransportSeals(
  items: readonly ItemDesc[],
  destination: string,
  isZeroDayFromSealDestination: (sealDestination: string) => boolean = () => false,
) {
  let transportSeal: ItemDesc | undefined;
  let nearbyTransportSeal: ItemDesc | undefined;
  let omniSeal: ItemDesc | undefined;
  for (const held of items) {
    if (!held) continue;
    const definition = itemMap[held.name];
    if (definition?.kind !== 'transport_seal') continue;
    if (definition.omni) omniSeal ??= held;
    else if (definition.destination === destination) {
      transportSeal ??= held;
    } else if (!nearbyTransportSeal && isZeroDayFromSealDestination(definition.destination)) {
      nearbyTransportSeal = held;
    }
    if (transportSeal && omniSeal) break;
  }
  return { transportSeal: transportSeal ?? nearbyTransportSeal, omniSeal };
}
