import type { Item, ItemKind } from './item';
import type { Realm } from './realm';

export type InventoryCategory = 'all' | 'favourites' | 'usable' | ItemKind;

export interface InventoryFilters {
  /** Whether the item belongs in the native Usable tab, including disabled use actions. */
  isUsableItem: (item: Item) => boolean;
  matchesInventoryCategory: (item: Item, category: InventoryCategory) => boolean;
  /** Searches the translated name, description and rendered tooltip for the current player. */
  matchesInventorySearch: (item: Item, query: string) => boolean;
}

export interface VirtualInventoryGridProps {
  /** Pass the rows and realm groups returned by groupItemsGrid. */
  groupedItems: { rows: Item[][]; groups: { realm: Realm; count: number }[] };
}

export interface ItemSelectionEntry {
  id: string;
  item: Item;
  disabled: boolean;
  select: () => void;
}

export interface FlowExecution {
  result: Record<string, unknown>;
  canContinue: boolean;
}

export type FlowPlan = {
  summary: Record<string, unknown>;
} & (
  | { reportsResult?: false; commit: () => void }
  | { reportsResult: true; commit: () => FlowExecution }
);

export interface GameFlow {
  name: string;
  description: string;
  priority: number;
  state: Record<string, unknown>;
  compactState?: Record<string, unknown>;
  options: Record<string, unknown>[];
  optionDetails?: (option: Record<string, unknown>) => Record<string, unknown>;
  inputSchema: Record<string, unknown>;
  plan: (input: unknown) => FlowPlan;
}

export type ItemSelectionFlow = (
  entries: readonly ItemSelectionEntry[],
  disabledReason?: string,
) => GameFlow;

export interface GameFlowBindingProps {
  /** A factory reads the current item selection when the flow is inspected or executed. */
  flow: GameFlow | (() => GameFlow | undefined) | undefined;
}
