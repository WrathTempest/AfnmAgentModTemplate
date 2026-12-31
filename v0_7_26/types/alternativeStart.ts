import type { Translatable } from './translatable';
import type { GameEvent } from './event';
import type { ItemDesc } from './item';
import type { PlayerEntity } from './entity';

/**
 * Configuration for an alternative game start.
 * Mods can register alternative starts to provide different opening experiences,
 * starting locations, and initial player setups.
 */
export interface AlternativeStart {
  /**
   * Unique identifier for this start (e.g., "defaultStart", "rogueStart")
   */
  name: string;

  /**
   * Display name shown in the UI (e.g., "Standard Start", "Rogue Cultivator")
   */
  displayName: string;

  /**
   * Description shown in the selection UI explaining this start option
   */
  description: Translatable;

  /**
   * The root event that plays when starting the game.
   * This replaces the default newGameEvent.
   */
  rootEvent: GameEvent;
  /** Optional authored skip route, including choices and its own starting rewards. */
  skipOpeningEvent?: GameEvent;
  startCalendar?: { year: number; month: number; day: number };

  /**
   * Narrative recap shown before a skipped opening is applied.
   * Each entry is rendered as a separate paragraph.
   */
  skipOpeningSummary: Translatable[];

  /**
   * The starting location name. This location will be registered as a root
   * for discovery (if not already) and the player will start here.
   */
  startLocation: string;

  /**
   * Items to give the player at game start.
   */
  startItems?: ItemDesc[];

  /**
   * Technique names to teach the player at game start.
   */
  startTechniques?: string[];

  /**
   * Recipe names to teach the player at game start.
   */
  startRecipes?: string[];

  /**
   * Destiny names to grant the player at game start.
   */
  startDestinies?: string[];

  /**
   * Quest names to add to the player's quest log at game start.
   */
  startQuests?: string[];

  /**
   * Spirit stones to give at game start.
   */
  startMoney?: number;

  /**
   * Sect favour to give at game start.
   */
  startFavour?: number;

  /**
   * Condition expression for this start to be available.
   * If undefined, the start is always available.
   * Example: "completedGameOnce" to require a previous completion.
   */
  condition?: string;

  /**
   * Optional function to modify the player entity after base setup.
   * Called after backgrounds are applied but before the game starts.
   */
  modifyPlayer?: (player: PlayerEntity) => PlayerEntity;
}
