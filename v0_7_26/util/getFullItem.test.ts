import { describe, expect, it } from 'vitest';
import { getFullItem } from './getFullItem';
import type { ConcoctionItem } from '../types/item';

// ---------------------------------------------------------------------------
// getFullItem — tests for item resolution, quality-tier upgrades, and
// fallback lookup chains (technique / manual / room / crafting technique)
// ---------------------------------------------------------------------------

describe('getFullItem', () => {
  // -------------------------------------------------------------------------
  // Undefined / null-like input
  // -------------------------------------------------------------------------
  describe('undefined input', () => {
    it('returns the unknown item placeholder', () => {
      const result = getFullItem(undefined);
      expect(result.name).toBe('Unknown Item');
    });

    it('returns "Item not found." description', () => {
      const result = getFullItem(undefined);
      expect(result.description).toBe('Item not found.');
    });

    it('defaults stacks to 1', () => {
      const result = getFullItem(undefined);
      expect(result.stacks).toBe(1);
    });

    it('returns kind "treasure" for the unknown placeholder', () => {
      const result = getFullItem(undefined);
      expect(result.kind).toBe('treasure');
    });
  });

  // -------------------------------------------------------------------------
  // Unknown item name
  // -------------------------------------------------------------------------
  describe('unknown item name', () => {
    it('returns the unknown item placeholder for an unrecognised name', () => {
      const result = getFullItem({ name: 'NonExistentItemXYZ_abc_123' });
      expect(result.name).toBe('Unknown Item');
    });

    it('sets description to JSON.stringify(desc) for an unrecognised name', () => {
      const desc = { name: 'NonExistentItemXYZ_abc_123' };
      const result = getFullItem(desc);
      expect(result.description).toBe(JSON.stringify(desc));
    });

    it('defaults stacks to 1 for an unrecognised item', () => {
      const result = getFullItem({ name: 'NonExistentItemXYZ_abc_123' });
      expect(result.stacks).toBe(1);
    });
  });

  // -------------------------------------------------------------------------
  // Real item lookup (Crystallized Qi: kind='material', valueTier=4)
  // -------------------------------------------------------------------------
  describe('real item lookup', () => {
    it('resolves Crystallized Qi from the item map', () => {
      const result = getFullItem({ name: 'Crystallized Qi' });
      expect(result.name).toBe('Crystallized Qi');
      expect(result.kind).toBe('material');
    });

    it('returns a clone, not the original itemMap reference', () => {
      const a = getFullItem({ name: 'Crystallized Qi' });
      const b = getFullItem({ name: 'Crystallized Qi' });
      expect(a).not.toBe(b);
    });

    it('defaults stacks to 1 when not specified', () => {
      const result = getFullItem({ name: 'Crystallized Qi' });
      expect(result.stacks).toBe(1);
    });

    it('sets stacks from the desc when provided', () => {
      const result = getFullItem({ name: 'Crystallized Qi', stacks: 7 });
      expect(result.stacks).toBe(7);
    });

    it('sets hiddenPotential from desc', () => {
      const result = getFullItem({ name: 'Crystallized Qi', hiddenPotential: 3 });
      expect(result.hiddenPotential).toBe(3);
    });

    it('leaves hiddenPotential undefined when not provided', () => {
      const result = getFullItem({ name: 'Crystallized Qi' });
      expect(result.hiddenPotential).toBeUndefined();
    });

    it('leaves enchantment undefined when not provided', () => {
      const result = getFullItem({ name: 'Crystallized Qi' });
      expect(result.enchantment).toBeUndefined();
    });

    it('leaves enchantment undefined for an unknown enchantment key', () => {
      const result = getFullItem({
        name: 'Crystallized Qi',
        enchantment: { kind: 'NonExistentEnchantXYZ', rarity: 'mundane' },
      });
      expect(result.enchantment).toBeUndefined();
    });
  });

  // -------------------------------------------------------------------------
  // harmonyAugment
  // -------------------------------------------------------------------------
  describe('harmonyAugment', () => {
    it('is undefined when no augment is supplied', () => {
      const result = getFullItem({ name: 'Crystallized Qi' });
      expect(result.harmonyAugment).toBeUndefined();
    });

    it('carries the augment through onto the built item', () => {
      const result = getFullItem({
        name: 'Crystallized Qi',
        harmonyAugment: { type: 'forge', quality: 3 },
      });
      expect(result.harmonyAugment).toEqual({ type: 'forge', quality: 3 });
    });

    it('does not synthesise an augment without an explicit harmonyAugment', () => {
      const result = getFullItem({ name: 'Crystallized Qi' });
      expect(result.harmonyAugment).toBeUndefined();
    });
  });

  // -------------------------------------------------------------------------
  // Technique fallback lookup
  // -------------------------------------------------------------------------
  describe('technique fallback lookup', () => {
    // 'Advancing Fist' is in techniqueMap but not in itemMap or craftingTechniqueMap
    it('resolves Advancing Fist as a technique item when not in itemMap', () => {
      const result = getFullItem({ name: 'Advancing Fist' });
      expect(result.kind).toBe('technique');
      expect(result.name).toBe('Advancing Fist');
    });

    it('defaults technique item stacks to 1', () => {
      const result = getFullItem({ name: 'Advancing Fist' });
      expect(result.stacks).toBe(1);
    });

    it('gives technique item rarity "mundane"', () => {
      const result = getFullItem({ name: 'Advancing Fist' });
      expect(result.rarity).toBe('mundane');
    });

    it('applies stacks from desc for technique items', () => {
      const result = getFullItem({ name: 'Advancing Fist', stacks: 3 });
      expect(result.stacks).toBe(3);
    });
  });

  // -------------------------------------------------------------------------
  // Manual fallback lookup
  // -------------------------------------------------------------------------
  describe('manual fallback lookup', () => {
    it('resolves the Crane at the Ford when not in itemMap', () => {
      const result = getFullItem({ name: 'Crane at the Ford' });
      expect(result.kind).toBe('manual');
      expect(result.name).toBe('Crane at the Ford');
    });

    it('registers the replacement as a separately acquired item', () => {
      expect(getFullItem({ name: 'Moon Beam Manual' }).name).toBe('Unknown Item');
      const book = getFullItem({ name: 'Dawn Needle Primer' });
      expect(book.kind).toBe('manual');
      expect(book.name).toBe('Dawn Needle Primer');
    });

    it('defaults manual item stacks to 1', () => {
      const result = getFullItem({ name: 'Crane at the Ford' });
      expect(result.stacks).toBe(1);
    });
  });

  // -------------------------------------------------------------------------
  // Room (blueprint) fallback lookup
  // -------------------------------------------------------------------------
  describe('room (blueprint) fallback lookup', () => {
    it('resolves the Transport Array room as a blueprint item', () => {
      const result = getFullItem({ name: 'Transport Array' });
      expect(result.kind).toBe('blueprint');
    });

    it('blueprint item name begins with "Blueprint:"', () => {
      const result = getFullItem({ name: 'Transport Array' });
      expect(result.name).toContain('Blueprint:');
    });

    it('defaults blueprint item stacks to 1', () => {
      const result = getFullItem({ name: 'Transport Array' });
      expect(result.stacks).toBe(1);
    });
  });

  // -------------------------------------------------------------------------
  // Crafting technique fallback lookup
  // -------------------------------------------------------------------------
  describe('crafting technique fallback lookup', () => {
    it('resolves Energised Fusion as an action item', () => {
      const result = getFullItem({ name: 'Energised Fusion' });
      expect(result.kind).toBe('action');
      expect(result.name).toBe('Energised Fusion');
    });

    it('defaults action item stacks to 1', () => {
      const result = getFullItem({ name: 'Energised Fusion' });
      expect(result.stacks).toBe(1);
    });

    it('gives action item rarity "mundane"', () => {
      const result = getFullItem({ name: 'Energised Fusion' });
      expect(result.rarity).toBe('mundane');
    });
  });
});
