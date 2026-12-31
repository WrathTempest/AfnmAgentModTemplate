import type { EventStep } from '../types/event';
import type { ItemDesc } from '../types/item';
import type { MineChamber } from '../types/mine';

/**
 * Walk an event step tree and collect every item that the chamber may grant
 * the player. Used by the embark dialog so the "Possible Rewards" section
 * reflects what the chamber actually pays out, not just what ore/vein/random
 * chambers happen to declare.
 *
 * Dedupes by item name so a chamber that grants the same item at multiple
 * points only lists it once in the dialog.
 */
export const getEventChamberRewards = (chamber: MineChamber): ItemDesc[] => {
  if (chamber.kind !== 'event') return [];

  const collected: ItemDesc[] = [];
  const seen = new Set<string>();

  const visit = (steps: EventStep[]): void => {
    for (const step of steps) {
      switch (step.kind) {
        case 'addItem': {
          if (!seen.has(step.item.name)) {
            seen.add(step.item.name);
            collected.push(step.item);
          }
          break;
        }
        case 'addMultipleItem': {
          for (const entry of step.items) {
            if (!seen.has(entry.item.name)) {
              seen.add(entry.item.name);
              collected.push(entry.item);
            }
          }
          break;
        }
        case 'displayAddItem': {
          if (!seen.has(step.item.name)) {
            seen.add(step.item.name);
            collected.push(step.item);
          }
          break;
        }
        case 'combat':
          // Defeat ends the run, so only the victory branch feeds back into
          // the rewards the player can actually expect.
          visit(step.victory);
          break;
        case 'conditional':
          for (const branch of step.branches) {
            visit(branch.children);
          }
          break;
        case 'choice':
          for (const choice of step.choices) {
            visit(choice.children);
          }
          break;
        default:
          break;
      }
    }
  };

  visit(chamber.event);
  return collected;
};
