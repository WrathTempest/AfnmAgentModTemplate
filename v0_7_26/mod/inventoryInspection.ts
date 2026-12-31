import type { ItemDesc } from '../types/item';

type InspectItem = (item: ItemDesc) => boolean;
const inspectors = new Map<InspectItem, number>();

export function registerInventoryInspector(inspector: InspectItem, depth: number) {
  inspectors.set(inspector, depth);
  return () => {
    inspectors.delete(inspector);
  };
}

export function inspectItem(item: ItemDesc): boolean {
  let foremost: InspectItem | undefined;
  let topDepth = -1;
  for (const [inspector, depth] of inspectors) {
    if (depth >= topDepth) {
      topDepth = depth;
      foremost = inspector;
    }
  }
  return foremost?.(item) ?? false;
}
