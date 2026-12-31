import { describe, it, expect, afterEach } from 'vitest';
import type { EnemyEntity } from '../types/entity';
import {
  applyLocalMapModifier,
  frenziedModifier,
  twistedModifier,
  realmbreakerModifier,
} from './localMapModifiers';
import { twistedRemnant } from '../data/items/tokens/twistedRemnant';
import { realmbreakerCoreMap } from '../data/items/material/realmbreakerCore';
import {
  setGlobalTranslations,
  setGlobalLanguage,
  t,
  tr,
} from './translation';

const makeEnemy = (overrides: Partial<EnemyEntity> = {}): EnemyEntity =>
  ({
    name: 'Forest Boar',
    image: '',
    imageScale: 1,
    realm: 'bodyForging',
    realmProgress: 'Early',
    difficulty: 'medium',
    battleLength: 'medium',
    stances: [],
    stanceRotation: [],
    rotationOverrides: [],
    drops: [],
    ...overrides,
  }) as EnemyEntity;

afterEach(() => {
  setGlobalTranslations({});
  setGlobalLanguage('en');
});

describe('applyLocalMapModifier', () => {
  describe('twistedModifier', () => {
    // The Twisted Map's Twisted Remnant payout moved from a per-enemy drop to
    // a fixed 9-remnant batch on map victory (see createLocalMapEvent). The
    // modifier must no longer add a Twisted Remnant drop per enemy, otherwise
    // the map becomes a guaranteed net positive against its shop cost
    // (issue #8515).

    it('does not append a per-enemy Twisted Remnant drop', () => {
      const result = applyLocalMapModifier(makeEnemy(), twistedModifier);
      const remnantDrop = result.drops.find((d) => d.item.name === twistedRemnant.name);
      expect(remnantDrop).toBeUndefined();
    });

    it('preserves existing drops without injecting a Twisted Remnant', () => {
      const existing = {
        item: { name: 'Bone', kind: 'material' } as never,
        chance: 0.5,
        amount: 1,
      };
      const result = applyLocalMapModifier(makeEnemy({ drops: [existing] }), twistedModifier);
      expect(result.drops).toHaveLength(1);
      expect(result.drops[0].item.name).toBe('Bone');
    });

    it('does not mutate the original enemy', () => {
      const original = makeEnemy();
      applyLocalMapModifier(original, twistedModifier);
      expect(original.drops).toHaveLength(0);
    });
  });

  describe('realmbreakerModifier (regression check)', () => {
    it('still appends a Realmbreaker Core drop', () => {
      const result = applyLocalMapModifier(makeEnemy(), realmbreakerModifier);
      const coreDrop = result.drops.find(
        (d) => d.item.name === realmbreakerCoreMap[result.realm].name,
      );
      expect(coreDrop).toBeDefined();
      expect(coreDrop?.chance).toBe(1);
      expect(coreDrop?.amount).toBe(1);
    });
  });

  describe('frenziedModifier displayName (issue #8538)', () => {
    // Issue #8538: enemy names composed by applyLocalMapModifier surfaced the
    // raw English modifier label ("Frenzied") instead of the localised modifier
    // label ("狂暴的" in zh-CN) on the combat screen. The fix uses
    // modifier.displayName (a Translatable that already routes through the
    // mapModifier context) instead of the literal modifier.name, so each part of
    // the composite name is resolved through its own translation.
    it('renders the localised modifier label instead of the raw English word', () => {
      setGlobalLanguage('zh-CN');
      setGlobalTranslations({
        'Frenzied:mapModifier': '狂暴的',
        '饿鬼破界者': '饿鬼破界者',
      });

      const enemy = makeEnemy({
        name: '饿鬼破界者',
        displayName: tr('饿鬼破界者'),
      });

      const result = applyLocalMapModifier(enemy, frenziedModifier);
      const rendered = t(result.displayName ?? result.name);

      expect(rendered).not.toContain('Frenzied');
      expect(rendered).toContain('狂暴的');
      expect(rendered).toContain('饿鬼破界者');
    });

    it('keeps the English label when no localisation is loaded', () => {
      const enemy = makeEnemy({
        name: 'Realmbreaker',
        displayName: tr('Realmbreaker'),
      });

      const result = applyLocalMapModifier(enemy, frenziedModifier);
      const rendered = t(result.displayName ?? result.name);

      expect(rendered).toBe('Frenzied Realmbreaker');
    });
  });
});
