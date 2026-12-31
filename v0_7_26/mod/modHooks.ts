import { CombatEntity, CraftingEntity, EnemyEntity, PlayerEntity } from '../types/entity';
import type { EnchantmentDesc, Item, ItemDesc, ItemKind, RecipeItem } from '../types/item';
import type { InventoryActionGroup } from '../types/inventoryActions';
import { CraftingRecipeStats } from '../types/craftingTechnique';
import { BreakthroughState } from '../types/breakthrough';
import { CharactersState } from '../types/reduxState';
import {
  AddItemStep,
  AddMultipleItemStep,
  AuctionStep,
  CombatStep,
  CraftingStep,
  DropItemStep,
  DualCultivationStep,
  EventStep,
  FightCharacterStep,
  StoneCuttingStep,
  TournamentStep,
} from '../types/event';
import { AuctionItem } from '../types/auction';
import { CraftingResult } from '../types/craftingState';
import { LocationEvent } from '../types/location';
import { DamageType } from '../types/DamageType';
import type { RootState } from '../types/reduxState';
import type { ModHooks, NewGameIntent, Save } from '../types/mod';
import { CurrentCombatState, RoundStep } from '../types';
import { invalidatePlayerEntityCaches } from '../util/playerEntityCacheRevision';

type ReplayHookName =
  | 'onCalculateDamage'
  | 'onCombatBeforeStep'
  | 'onCombatAfterStep'
  | 'onCombatRoundStart'
  | 'onCombatRoundEnd'
  | 'onConsumeItem'
  | 'onCreateEnemyCombatEntity';

class ModHooksRegistry {
  private playback?: { hooks: ModHooks; state: CurrentCombatState };

  private itemActionListeners = new Set<() => void>();
  private itemActionsRevision = 0;

  private hooks: ModHooks = {
    onItemAction: [],
    onCreatePlayerCombatEntity: [],
    onCreatePlayerCraftingEntity: [],
    onBeforeCraft: [],
    onCreateEnemyCombatEntity: [],
    onDeriveRecipeDifficulty: [],
    onModifyRecipeIngredients: [],
    onCompleteCombat: [],
    onCompleteTournament: [],
    onCompleteDualCultivation: [],
    onCompleteCrafting: [],
    onCompleteAuction: [],
    onCompleteStoneCutting: [],
    onEventDropItem: [],
    onGenerateExploreEvents: [],
    onCalculateDamage: [],
    onLocationEnter: [],
    onLootDrop: [],
    onAdvanceDay: [],
    onAdvanceMonth: [],
    onBeforeCombat: [],
    onConsumeItem: [],
    onCombatRoundEnd: [],
    onReduxAction: [],
    onReduxActionPayload: [],
    onDeriveEquipmentUpgradeRequirement: [],
    onCompleteEquipmentUpgrade: [],
    onDeriveEquipmentReforgeRequirement: [],
    onDeriveEquipmentReharmonizeRequirement: [],
    onCompleteEquipmentReforge: [],
    onCompleteEquipmentReharmonize: [],
    onNewGame: [],
    onGameLoad: [],
    onDeleteCharacter: [],
    onCombatBeforeStep: [],
    onCombatAfterStep: [],
    onCombatRoundStart: [],
  };

  subscribeItemActions = (listener: () => void): (() => void) => {
    this.itemActionListeners.add(listener);
    return () => this.itemActionListeners.delete(listener);
  };

  getItemActionsRevision = (): number => this.itemActionsRevision;

  private notifyItemActions() {
    this.itemActionsRevision++;
    this.itemActionListeners.forEach((listener) => listener());
  }

  registerOnItemAction(
    kind: ItemKind,
    interceptor: ModHooks['onItemAction'][number]['interceptor'],
  ) {
    const entry = { kind, interceptor };
    this.hooks.onItemAction.push(entry);
    this.notifyItemActions();
    return () => {
      const index = this.hooks.onItemAction.indexOf(entry);
      if (index !== -1) {
        this.hooks.onItemAction.splice(index, 1);
        this.notifyItemActions();
      }
    };
  }

  hasItemActionHooks(kind: ItemKind): boolean {
    return this.hooks.onItemAction.some((entry) => entry.kind === kind);
  }

  applyItemActions(item: Item, groups: InventoryActionGroup[]): InventoryActionGroup[] {
    for (const { kind, interceptor } of this.hooks.onItemAction) {
      if (kind !== item.kind) continue;
      try {
        const next = interceptor(groups, item);
        if (!Array.isArray(next) || !next.every((group) => Array.isArray(group?.buttons))) {
          throw new Error('Expected an array of inventory action groups with buttons.');
        }
        groups = next;
      } catch (error) {
        console.error(`[Mod API] onItemAction failed for ${item.name}`, error);
      }
    }
    return groups;
  }

  registerOnCreatePlayerCombatEntity(
    interceptor: (
      player: PlayerEntity,
      combatEntity: CombatEntity,
      breakthrough: BreakthroughState,
      gameFlags: Record<string, number>,
    ) => CombatEntity,
  ): () => void {
    this.hooks.onCreatePlayerCombatEntity.push(interceptor);
    invalidatePlayerEntityCaches();
    return () => {
      const idx = this.hooks.onCreatePlayerCombatEntity.indexOf(interceptor);
      if (idx !== -1) {
        this.hooks.onCreatePlayerCombatEntity.splice(idx, 1);
        invalidatePlayerEntityCaches();
      }
    };
  }

  registerOnCreatePlayerCraftingEntity(
    interceptor: (
      player: PlayerEntity,
      craftingEntity: CraftingEntity,
      breakthrough: BreakthroughState,
      characters: CharactersState | undefined,
      gameFlags: Record<string, number>,
    ) => CraftingEntity,
  ): () => void {
    this.hooks.onCreatePlayerCraftingEntity.push(interceptor);
    invalidatePlayerEntityCaches();
    return () => {
      const idx = this.hooks.onCreatePlayerCraftingEntity.indexOf(interceptor);
      if (idx !== -1) {
        this.hooks.onCreatePlayerCraftingEntity.splice(idx, 1);
        invalidatePlayerEntityCaches();
      }
    };
  }

  registerOnBeforeCraft(
    interceptor: (
      player: CraftingEntity,
      recipe: RecipeItem,
      recipeStats: CraftingRecipeStats,
      gameFlags: Record<string, number>,
    ) =>
      | { recipe?: RecipeItem; recipeStats?: CraftingRecipeStats; player?: CraftingEntity }
      | undefined,
  ): () => void {
    this.hooks.onBeforeCraft.push(interceptor);
    return () => {
      const idx = this.hooks.onBeforeCraft.indexOf(interceptor);
      if (idx !== -1) this.hooks.onBeforeCraft.splice(idx, 1);
    };
  }

  registerOnCreateEnemyCombatEntity(
    interceptor: (
      enemy: EnemyEntity,
      combatEntity: CombatEntity,
      gameFlags: Record<string, number>,
    ) => CombatEntity,
  ): () => void {
    return this.registerReplayHook('onCreateEnemyCombatEntity', interceptor);
  }

  registerOnDeriveRecipeDifficulty(
    interceptor: (
      recipe: RecipeItem,
      recipeStats: CraftingRecipeStats,
      gameFlags: Record<string, number>,
    ) => CraftingRecipeStats,
  ): () => void {
    this.hooks.onDeriveRecipeDifficulty.push(interceptor);
    return () => {
      const idx = this.hooks.onDeriveRecipeDifficulty.indexOf(interceptor);
      if (idx !== -1) this.hooks.onDeriveRecipeDifficulty.splice(idx, 1);
    };
  }

  registerOnModifyRecipeIngredients(
    interceptor: (recipe: RecipeItem, gameFlags: Record<string, number>) => RecipeItem,
  ): () => void {
    this.hooks.onModifyRecipeIngredients.push(interceptor);
    return () => {
      const idx = this.hooks.onModifyRecipeIngredients.indexOf(interceptor);
      if (idx !== -1) this.hooks.onModifyRecipeIngredients.splice(idx, 1);
    };
  }

  registerOnCompleteCombat(
    interceptor: (
      eventStep: CombatStep | FightCharacterStep,
      victory: boolean,
      playerCombatState: CombatEntity,
      foughtEnemies: EnemyEntity[],
      droppedItems: Item[],
      gameFlags: Record<string, number>,
    ) => EventStep[],
  ): () => void {
    this.hooks.onCompleteCombat.push(interceptor);
    return () => {
      const idx = this.hooks.onCompleteCombat.indexOf(interceptor);
      if (idx !== -1) this.hooks.onCompleteCombat.splice(idx, 1);
    };
  }

  registerOnCompleteTournament(
    interceptor: (
      eventStep: TournamentStep,
      tournamentState: 'victory' | 'second' | 'defeat',
      gameFlags: Record<string, number>,
    ) => EventStep[],
  ): () => void {
    this.hooks.onCompleteTournament.push(interceptor);
    return () => {
      const idx = this.hooks.onCompleteTournament.indexOf(interceptor);
      if (idx !== -1) this.hooks.onCompleteTournament.splice(idx, 1);
    };
  }

  registerOnCompleteDualCultivation(
    interceptor: (
      eventStep: DualCultivationStep,
      success: boolean,
      gameFlags: Record<string, number>,
    ) => EventStep[],
  ): () => void {
    this.hooks.onCompleteDualCultivation.push(interceptor);
    return () => {
      const idx = this.hooks.onCompleteDualCultivation.indexOf(interceptor);
      if (idx !== -1) this.hooks.onCompleteDualCultivation.splice(idx, 1);
    };
  }

  registerOnCompleteCrafting(
    interceptor: (
      eventStep: CraftingStep,
      item: CraftingResult | undefined,
      gameFlags: Record<string, number>,
    ) => EventStep[],
  ): () => void {
    this.hooks.onCompleteCrafting.push(interceptor);
    return () => {
      const idx = this.hooks.onCompleteCrafting.indexOf(interceptor);
      if (idx !== -1) this.hooks.onCompleteCrafting.splice(idx, 1);
    };
  }

  registerOnCompleteAuction(
    interceptor: (
      eventStep: AuctionStep,
      itemsBought: AuctionItem[],
      gameFlags: Record<string, number>,
    ) => EventStep[],
  ): () => void {
    this.hooks.onCompleteAuction.push(interceptor);
    return () => {
      const idx = this.hooks.onCompleteAuction.indexOf(interceptor);
      if (idx !== -1) this.hooks.onCompleteAuction.splice(idx, 1);
    };
  }

  registerOnCompleteStoneCutting(
    interceptor: (eventStep: StoneCuttingStep, gameFlags: Record<string, number>) => EventStep[],
  ): () => void {
    this.hooks.onCompleteStoneCutting.push(interceptor);
    return () => {
      const idx = this.hooks.onCompleteStoneCutting.indexOf(interceptor);
      if (idx !== -1) this.hooks.onCompleteStoneCutting.splice(idx, 1);
    };
  }

  registerOnEventDropItem(
    interceptor: (
      item: ItemDesc,
      step: AddItemStep | AddMultipleItemStep | DropItemStep,
      gameFlags: Record<string, number>,
    ) => ItemDesc,
  ): () => void {
    this.hooks.onEventDropItem.push(interceptor);
    return () => {
      const idx = this.hooks.onEventDropItem.indexOf(interceptor);
      if (idx !== -1) this.hooks.onEventDropItem.splice(idx, 1);
    };
  }

  registerOnGenerateExploreEvents(
    interceptor: (
      locationId: string,
      events: LocationEvent[],
      gameFlags: Record<string, number>,
    ) => LocationEvent[],
  ): () => void {
    this.hooks.onGenerateExploreEvents.push(interceptor);
    return () => {
      const idx = this.hooks.onGenerateExploreEvents.indexOf(interceptor);
      if (idx !== -1) this.hooks.onGenerateExploreEvents.splice(idx, 1);
    };
  }

  registerOnCalculateDamage(
    interceptor: (
      attacker: CombatEntity,
      defender: CombatEntity,
      damage: number,
      damageType: DamageType | undefined,
      gameFlags: Record<string, number>,
    ) => number,
  ): () => void {
    return this.registerReplayHook('onCalculateDamage', interceptor);
  }

  registerOnLocationEnter(
    interceptor: (locationId: string, gameFlags: Record<string, number>) => void,
  ): () => void {
    this.hooks.onLocationEnter.push(interceptor);
    return () => {
      const idx = this.hooks.onLocationEnter.indexOf(interceptor);
      if (idx !== -1) this.hooks.onLocationEnter.splice(idx, 1);
    };
  }

  registerOnLootDrop(
    interceptor: (items: Item[], gameFlags: Record<string, number>) => void,
  ): () => void {
    this.hooks.onLootDrop.push(interceptor);
    return () => {
      const idx = this.hooks.onLootDrop.indexOf(interceptor);
      if (idx !== -1) this.hooks.onLootDrop.splice(idx, 1);
    };
  }

  registerOnAdvanceDay(
    interceptor: (days: number, gameFlags: Record<string, number>) => void,
  ): () => void {
    this.hooks.onAdvanceDay.push(interceptor);
    return () => {
      const idx = this.hooks.onAdvanceDay.indexOf(interceptor);
      if (idx !== -1) this.hooks.onAdvanceDay.splice(idx, 1);
    };
  }

  registerOnAdvanceMonth(
    interceptor: (month: number, year: number, gameFlags: Record<string, number>) => void,
  ): () => void {
    this.hooks.onAdvanceMonth.push(interceptor);
    return () => {
      const idx = this.hooks.onAdvanceMonth.indexOf(interceptor);
      if (idx !== -1) this.hooks.onAdvanceMonth.splice(idx, 1);
    };
  }

  registerOnBeforeCombat(
    interceptor: (
      enemies: EnemyEntity[],
      playerState: CombatEntity,
      gameFlags: Record<string, number>,
    ) => { enemies: EnemyEntity[]; playerState: CombatEntity },
  ): () => void {
    this.hooks.onBeforeCombat.push(interceptor);
    return () => {
      const idx = this.hooks.onBeforeCombat.indexOf(interceptor);
      if (idx !== -1) this.hooks.onBeforeCombat.splice(idx, 1);
    };
  }

  registerOnConsumeItem(
    interceptor: (item: Item, target: CombatEntity, gameFlags: Record<string, number>) => void,
  ): () => void {
    return this.registerReplayHook('onConsumeItem', interceptor);
  }

  registerOnReduxAction(
    interceptor: (
      actionType: string,
      stateBefore: RootState,
      stateAfter: RootState,
      payload: Readonly<unknown>,
    ) => RootState,
  ): () => void {
    this.hooks.onReduxAction.push(interceptor);
    return () => {
      const idx = this.hooks.onReduxAction.indexOf(interceptor);
      if (idx !== -1) this.hooks.onReduxAction.splice(idx, 1);
    };
  }

  registerOnReduxActionPayload(
    interceptor: (actionType: string, payload: unknown, stateBefore: RootState) => unknown | null,
  ): () => void {
    this.hooks.onReduxActionPayload.push(interceptor);
    return () => {
      const idx = this.hooks.onReduxActionPayload.indexOf(interceptor);
      if (idx !== -1) this.hooks.onReduxActionPayload.splice(idx, 1);
    };
  }

  registerOnDeriveEquipmentUpgradeRequirement(
    interceptor: (
      baseItem: Item,
      costItems: Item[],
      resultItem: {
        resultItemName: string;
        resultQualityTier: number;
        resultHiddenPotential?: number;
        resultEnchantment?: EnchantmentDesc;
      },
      gameFlags: Record<string, number>,
    ) =>
      | {
          costItems?: Item[];
          resultItem?: Partial<{
            resultItemName: string;
            resultQualityTier: number;
            resultHiddenPotential: number;
            resultEnchantment: EnchantmentDesc;
          }>;
        }
      | undefined,
  ): () => void {
    this.hooks.onDeriveEquipmentUpgradeRequirement.push(interceptor);
    return () => {
      const idx = this.hooks.onDeriveEquipmentUpgradeRequirement.indexOf(interceptor);
      if (idx !== -1) this.hooks.onDeriveEquipmentUpgradeRequirement.splice(idx, 1);
    };
  }

  registerOnCompleteEquipmentUpgrade(
    interceptor: (
      baseItem: Item,
      costItems: Item[],
      resultItem: Item,
      gameFlags: Record<string, number>,
    ) => void,
  ): () => void {
    this.hooks.onCompleteEquipmentUpgrade.push(interceptor);
    return () => {
      const idx = this.hooks.onCompleteEquipmentUpgrade.indexOf(interceptor);
      if (idx !== -1) this.hooks.onCompleteEquipmentUpgrade.splice(idx, 1);
    };
  }

  registerOnDeriveEquipmentReforgeRequirement(
    interceptor: (
      baseItem: Item,
      costItems: Item[],
      resultItem: {
        resultItemName: string;
        resultQualityTier: number;
        resultHiddenPotential?: number;
        resultEnchantment?: EnchantmentDesc;
      },
      gameFlags: Record<string, number>,
    ) =>
      | {
          costItems?: Item[];
          resultItem?: Partial<{
            resultItemName: string;
            resultQualityTier: number;
            resultHiddenPotential: number;
            resultEnchantment: EnchantmentDesc;
          }>;
        }
      | undefined,
  ): () => void {
    this.hooks.onDeriveEquipmentReforgeRequirement.push(interceptor);
    return () => {
      const idx = this.hooks.onDeriveEquipmentReforgeRequirement.indexOf(interceptor);
      if (idx !== -1) this.hooks.onDeriveEquipmentReforgeRequirement.splice(idx, 1);
    };
  }

  registerOnDeriveEquipmentReharmonizeRequirement(
    interceptor: (
      baseItem: Item,
      costItems: Item[],
      resultItem: Item,
      gameFlags: Record<string, number>,
    ) => { costItems?: Item[]; resultItem?: Item } | undefined,
  ): () => void {
    this.hooks.onDeriveEquipmentReharmonizeRequirement.push(interceptor);
    return () => {
      const idx = this.hooks.onDeriveEquipmentReharmonizeRequirement.indexOf(interceptor);
      if (idx !== -1) this.hooks.onDeriveEquipmentReharmonizeRequirement.splice(idx, 1);
    };
  }

  registerOnCompleteEquipmentReforge(
    interceptor: (
      baseItem: Item,
      costItems: Item[],
      resultItem: Item,
      gameFlags: Record<string, number>,
    ) => { costItems?: Item[]; resultItem?: Item } | undefined,
  ): () => void {
    this.hooks.onCompleteEquipmentReforge.push(interceptor);
    return () => {
      const idx = this.hooks.onCompleteEquipmentReforge.indexOf(interceptor);
      if (idx !== -1) this.hooks.onCompleteEquipmentReforge.splice(idx, 1);
    };
  }

  registerOnCompleteEquipmentReharmonize(
    interceptor: (
      baseItem: Item,
      costItems: Item[],
      resultItem: Item,
      gameFlags: Record<string, number>,
    ) => { costItems?: Item[]; resultItem?: Item } | undefined,
  ): () => void {
    this.hooks.onCompleteEquipmentReharmonize.push(interceptor);
    return () => {
      const idx = this.hooks.onCompleteEquipmentReharmonize.indexOf(interceptor);
      if (idx !== -1) this.hooks.onCompleteEquipmentReharmonize.splice(idx, 1);
    };
  }

  registerOnNewGame(interceptor: (intent: NewGameIntent) => NewGameIntent): () => void {
    this.hooks.onNewGame.push(interceptor);
    return () => {
      const idx = this.hooks.onNewGame.indexOf(interceptor);
      if (idx !== -1) this.hooks.onNewGame.splice(idx, 1);
    };
  }

  registerOnGameLoad(interceptor: (state: RootState) => RootState): () => void {
    this.hooks.onGameLoad.push(interceptor);
    return () => {
      const idx = this.hooks.onGameLoad.indexOf(interceptor);
      if (idx !== -1) this.hooks.onGameLoad.splice(idx, 1);
    };
  }

  registerOnDeleteCharacter(interceptor: (saveInfo: Save) => void): () => void {
    this.hooks.onDeleteCharacter.push(interceptor);
    return () => {
      const idx = this.hooks.onDeleteCharacter.indexOf(interceptor);
      if (idx !== -1) this.hooks.onDeleteCharacter.splice(idx, 1);
    };
  }

  registerOnCombatBeforeStep(
    interceptor: (
      step: RoundStep,
      ctx: CurrentCombatState,
    ) => CurrentCombatState | { cancel: true; logMessage: string } | null,
  ): () => void {
    return this.registerReplayHook('onCombatBeforeStep', interceptor);
  }

  registerOnCombatAfterStep(
    interceptor: (step: RoundStep, ctx: CurrentCombatState) => CurrentCombatState | null,
  ): () => void {
    return this.registerReplayHook('onCombatAfterStep', interceptor);
  }

  registerOnCombatRoundStart(
    interceptor: (ctx: CurrentCombatState) => CurrentCombatState | null,
  ): () => void {
    return this.registerReplayHook('onCombatRoundStart', interceptor);
  }

  registerOnCombatRoundEnd(
    interceptor: (ctx: CurrentCombatState) => CurrentCombatState | null,
  ): () => void {
    return this.registerReplayHook('onCombatRoundEnd', interceptor);
  }

  // Commands can retain the registry by reference. Changing a combat callback
  // creates a new version, so older commands keep their original callback order.
  private registerReplayHook<K extends ReplayHookName>(key: K, callback: ModHooks[K][number]) {
    this.hooks = { ...this.hooks, [key]: [...this.hooks[key], callback] };
    return () => {
      const callbacks: ModHooks[K][number][] = [...this.hooks[key]];
      const index = callbacks.indexOf(callback);
      if (index === -1) return;
      callbacks.splice(index, 1);
      this.hooks = { ...this.hooks, [key]: callbacks };
    };
  }

  withReplayHooks<T>(hooks: ModHooks, state: CurrentCombatState, run: () => T): T {
    const previous = this.playback;
    this.playback = { hooks, state };
    try {
      return run();
    } finally {
      this.playback = previous;
    }
  }

  getReplayState(): CurrentCombatState | undefined {
    return this.playback?.state;
  }

  getHooks(): ModHooks {
    return this.playback?.hooks ?? this.hooks;
  }
}

export const modHooksRegistry = new ModHooksRegistry();
