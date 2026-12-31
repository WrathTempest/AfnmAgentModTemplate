import { PlayerSprite } from '../types/mod';
import { Sex } from '../types/entity';
import { invalidatePlayerEntityCaches } from '../util/playerEntityCacheRevision';

/**
 * Registry for custom player sprites added by mods.
 * These sprites are displayed in character creation alongside the default sprites.
 */
class PlayerSpriteRegistry {
  private sprites: Map<string, PlayerSprite> = new Map();

  /**
   * Register a custom player sprite.
   * @param sprite - The sprite configuration to register
   * @throws Error if a sprite with the same ID already exists
   */
  register(sprite: PlayerSprite): void {
    if (this.sprites.has(sprite.id)) {
      console.warn(`Player sprite with ID "${sprite.id}" already exists, overwriting.`);
    }
    this.sprites.set(sprite.id, sprite);
    invalidatePlayerEntityCaches();
  }

  /**
   * Get all registered sprites for a specific gender.
   * @param sex - The gender to filter by ('male' or 'female')
   * @returns Array of sprites that match the gender or are marked as 'both'
   */
  getSpritesForGender(sex: Sex): PlayerSprite[] {
    const result: PlayerSprite[] = [];
    for (const sprite of this.sprites.values()) {
      if (sprite.gender === sex || sprite.gender === 'both') {
        result.push(sprite);
      }
    }
    return result;
  }

  /**
   * Get a specific sprite by ID.
   * @param id - The sprite ID
   * @returns The sprite or undefined if not found
   */
  getSprite(id: string): PlayerSprite | undefined {
    return this.sprites.get(id);
  }

  /**
   * Get all registered sprites.
   * @returns Array of all sprites
   */
  getAllSprites(): PlayerSprite[] {
    return Array.from(this.sprites.values());
  }

  /**
   * Check if a sprite ID exists in the registry.
   * @param id - The sprite ID to check
   * @returns True if the sprite exists
   */
  hasSprite(id: string): boolean {
    return this.sprites.has(id);
  }

  /**
   * Get the total count of registered sprites.
   * @returns Number of sprites
   */
  getCount(): number {
    return this.sprites.size;
  }

  /**
   * Clear all registered sprites (useful for testing or mod reloading).
   */
  clear(): void {
    this.sprites.clear();
    invalidatePlayerEntityCaches();
  }
}

export const playerSpriteRegistry = new PlayerSpriteRegistry();
