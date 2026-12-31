import { describe, it, expect, beforeEach } from 'vitest';
import { playerSpriteRegistry } from '../mod/playerSpriteRegistry';
import {
  getActivePlayerPosePack,
  getPlayerImageCount,
  getPlayerImageOptions,
} from './getPlayerImages';

describe('getActivePlayerPosePack', () => {
  beforeEach(() => {
    playerSpriteRegistry.clear();
  });

  const buildSprite = (id: string, baseSprites: Record<string, string>, variants?: unknown[]) => {
    playerSpriteRegistry.register({
      id,
      name: id,
      gender: 'male',
      sprites: {
        base: baseSprites.base ?? 'base.png',
        aggressive: baseSprites.aggressive ?? 'agg.png',
        defensive: baseSprites.defensive ?? 'def.png',
        hit: baseSprites.hit ?? 'hit.png',
        offensive: baseSprites.offensive ?? 'off.png',
        support: baseSprites.support ?? 'sup.png',
        utility: baseSprites.utility ?? 'util.png',
        craftingSupport: baseSprites.craftingSupport,
        craftingStabilize: baseSprites.craftingStabilize,
        craftingRefine: baseSprites.craftingRefine,
        craftingFusion: baseSprites.craftingFusion,
      },
      variants: variants as never,
    });
  };

  // male 01..15 are built-in sprites; index 15 is the first mod sprite slot
  const firstModIndex = 15;

  it('returns a full pose pack for a built-in sprite', () => {
    const pack = getActivePlayerPosePack('male', 0, undefined, undefined, {});
    expect(typeof pack.idle).toBe('string');
    expect(pack.idle.length).toBeGreaterThan(0);
    expect(typeof pack.support).toBe('string');
    expect(typeof pack.hit).toBe('string');
  });

  it('does not enumerate flags or locals for appearances without conditional variants', () => {
    const unusedVariables = new Proxy<Record<string, number>>(
      {},
      {
        ownKeys: () => {
          throw new Error('Unnecessary variable copy');
        },
      },
    );
    const base = getActivePlayerPosePack('male', 0, undefined, undefined);
    expect(
      getActivePlayerPosePack('male', 0, undefined, undefined, unusedVariables, unusedVariables),
    ).toEqual(base);
    expect(
      getActivePlayerPosePack(
        'male',
        0,
        'portrait.png',
        undefined,
        unusedVariables,
        unusedVariables,
      ),
    ).toMatchObject({ idle: 'customimg://portrait.png', hit: 'customimg://portrait.png' });
    buildSprite('no-variants', { base: 'mod.png' });
    expect(
      getActivePlayerPosePack(
        'male',
        firstModIndex,
        undefined,
        undefined,
        unusedVariables,
        unusedVariables,
      ),
    ).toMatchObject({ idle: 'mod.png' });
  });

  it('uses the custom image path for every pose when one is set', () => {
    const pack = getActivePlayerPosePack('male', firstModIndex, 'custom.png', undefined, {});
    expect(pack.idle).toBe('customimg://custom.png');
    expect(pack.support).toBe('customimg://custom.png');
    expect(pack.hit).toBe('customimg://custom.png');
  });

  it('materializes combat locals only when resolving conditional variants', () => {
    let reads = 0;
    const locals = () => {
      reads++;
      return { hp: 5 };
    };
    getActivePlayerPosePack('male', 0, undefined, undefined, {}, locals);
    expect(reads).toBe(0);
    buildSprite('lazy-local-variant', { base: 'healthy.png' }, [
      {
        condition: 'eclipse == 1 && hp < 20',
        sprites: { base: 'wounded.png' },
      },
    ]);
    expect(
      getActivePlayerPosePack('male', firstModIndex, undefined, undefined, { eclipse: 1 }, locals)
        .idle,
    ).toBe('wounded.png');
    expect(reads).toBe(1);
  });

  it('flattens uploaded customImages into a pose pack', () => {
    const pack = getActivePlayerPosePack(
      'male',
      firstModIndex,
      undefined,
      { idle: 'idle.png' } as never,
      {},
    );
    expect(pack.idle).toBe('customimg://idle.png');
  });

  it('inherits uploaded dual cultivation poses individually in a matching variant', () => {
    const pack = getActivePlayerPosePack(
      'female',
      0,
      undefined,
      {
        idle: 'standing.webp',
        dualCultivationIdle: 'seated.webp',
        dualCultivationSatisfaction: 'satisfaction.webp',
        dualCultivationPain: 'pain.webp',
        variants: [{ condition: 'rhythm > 0', dualCultivationPain: 'variant-pain.webp' }],
      },
      {},
      { rhythm: 1 },
    );
    expect(pack.idle).toBe('customimg://standing.webp');
    expect(pack.dualCultivationImageOverrides).toEqual([
      {
        image: 'customimg://seated.webp',
        givingImages: {
          satisfaction: 'customimg://satisfaction.webp',
          pain: 'customimg://variant-pain.webp',
        },
      },
    ]);
  });

  it('returns the base sprites for a mod sprite without variants', () => {
    buildSprite('spriteA', { base: 'a-base.png' });
    const pack = getActivePlayerPosePack('male', firstModIndex, undefined, undefined, {});
    expect(pack.idle).toBe('a-base.png');
  });

  it('uses a mod sprite defined with the new EntityImage `image` field', () => {
    playerSpriteRegistry.register({
      id: 'spriteImg',
      name: 'spriteImg',
      gender: 'male',
      image: {
        idle: 'img-idle.png',
        support: 'img-sup.png',
        variants: [{ condition: 'wounded == 1', idle: 'img-wounded.png' }],
      },
    });
    const pack = getActivePlayerPosePack('male', firstModIndex, undefined, undefined, {
      wounded: 1,
    });
    expect(pack.idle).toBe('img-wounded.png');
    expect(pack.support).toBe('img-sup.png');
  });

  it('resolves a current appearance by stable ID without consulting its index', () => {
    const option = getPlayerImageOptions('male')[0];
    const pack = getActivePlayerPosePack(
      'male',
      999,
      undefined,
      undefined,
      {},
      undefined,
      option.id,
    );
    expect(pack.idle).toBe(option.image.idle);
  });

  it('resolves a mod sprite by stable ID without consulting its position', () => {
    buildSprite('stable-mod', { base: 'stable-mod.png' });
    expect(getPlayerImageOptions('male').find((option) => option.name === 'stable-mod')?.id).toBe(
      'mod:stable-mod',
    );
    const pack = getActivePlayerPosePack(
      'male',
      undefined,
      undefined,
      undefined,
      {},
      undefined,
      'mod:stable-mod',
    );
    expect(pack.idle).toBe('stable-mod.png');

    playerSpriteRegistry.clear();
    buildSprite('inserted-before-it', { base: 'other.png' });
    buildSprite('stable-mod', { base: 'stable-mod-reloaded.png' });
    const reorderedPack = getActivePlayerPosePack(
      'male',
      undefined,
      undefined,
      undefined,
      {},
      undefined,
      'mod:stable-mod',
    );
    expect(reorderedPack.idle).toBe('stable-mod-reloaded.png');
  });

  it('keeps an old index-only save on the same legacy portrait', () => {
    const oldSavePack = getActivePlayerPosePack('male', 4, undefined, undefined, {});
    const stableLegacyPack = getActivePlayerPosePack(
      'male',
      undefined,
      undefined,
      undefined,
      {},
      undefined,
      'legacy:male:4',
    );
    expect(stableLegacyPack.idle).toBe(oldSavePack.idle);
  });

  it('falls back to the first built-in portrait for an out-of-range index', () => {
    const pack = getActivePlayerPosePack('male', 999, undefined, undefined, {});
    expect(typeof pack.idle).toBe('string');
    expect(pack.idle.length).toBeGreaterThan(0);
  });

  it('returns the always-active variant (no condition) when no other variant matches', () => {
    buildSprite('spriteA', { base: 'a-base.png' }, [
      { name: 'Default', sprites: { base: 'variant-base.png' } as never },
    ]);
    const pack = getActivePlayerPosePack('male', firstModIndex, undefined, undefined, {});
    expect(pack.idle).toBe('variant-base.png');
  });

  it('returns the first matching variant by condition', () => {
    buildSprite('spriteA', { base: 'a-base.png' }, [
      {
        name: 'Wounded',
        condition: 'wounded == 1',
        sprites: { base: 'wounded-base.png' } as never,
      },
      {
        name: 'Eclipse',
        condition: 'eclipse == 1',
        sprites: { base: 'eclipse-base.png' } as never,
      },
    ]);
    const pack = getActivePlayerPosePack('male', firstModIndex, undefined, undefined, {
      wounded: 1,
    });
    expect(pack.idle).toBe('wounded-base.png');
  });

  it('falls through to the next variant when earlier conditions do not match', () => {
    buildSprite('spriteA', { base: 'a-base.png' }, [
      {
        name: 'Wounded',
        condition: 'wounded == 1',
        sprites: { base: 'wounded-base.png' } as never,
      },
      {
        name: 'Eclipse',
        condition: 'eclipse == 1',
        sprites: { base: 'eclipse-base.png' } as never,
      },
    ]);
    const pack = getActivePlayerPosePack('male', firstModIndex, undefined, undefined, {
      eclipse: 1,
    });
    expect(pack.idle).toBe('eclipse-base.png');
  });

  it('returns the base sprites when no variant condition matches', () => {
    buildSprite('spriteA', { base: 'a-base.png' }, [
      {
        name: 'Wounded',
        condition: 'wounded == 1',
        sprites: { base: 'wounded-base.png' } as never,
      },
    ]);
    const pack = getActivePlayerPosePack('male', firstModIndex, undefined, undefined, {});
    expect(pack.idle).toBe('a-base.png');
  });

  it('matches a variant whose condition reads a local variable that is not in flags', () => {
    buildSprite('spriteA', { base: 'a-base.png' }, [
      {
        name: 'LowHp',
        // hp/maxhp come from the combat entity, not from flags.
        condition: 'hp * 100 < maxhp * 30',
        sprites: { base: 'lowhp-base.png' } as never,
      },
    ]);
    const pack = getActivePlayerPosePack(
      'male',
      firstModIndex,
      undefined,
      undefined,
      {},
      { hp: 20, maxhp: 100 },
    );
    expect(pack.idle).toBe('lowhp-base.png');
  });

  it('merges flags and locals so a condition can reference both', () => {
    buildSprite('spriteA', { base: 'a-base.png' }, [
      {
        name: 'EclipseAndLowHp',
        condition: 'eclipse == 1 && hp < 25',
        sprites: { base: 'eclipse-lowhp-base.png' } as never,
      },
    ]);
    const pack = getActivePlayerPosePack(
      'male',
      firstModIndex,
      undefined,
      undefined,
      { eclipse: 1 },
      { hp: 10 },
    );
    expect(pack.idle).toBe('eclipse-lowhp-base.png');
  });

  it('locals override flags on collision', () => {
    buildSprite('spriteA', { base: 'a-base.png' }, [
      {
        name: 'LowHp',
        condition: 'hp == 5',
        sprites: { base: 'lowhp-base.png' } as never,
      },
    ]);
    // The world flag `hp` is 100, but the combat-entity local `hp` is 5.
    // Locals must win so the variant fires on the live combat value.
    const pack = getActivePlayerPosePack(
      'male',
      firstModIndex,
      undefined,
      undefined,
      { hp: 100 },
      { hp: 5 },
    );
    expect(pack.idle).toBe('lowhp-base.png');
  });

  it('falls back to flags when the local variable is absent', () => {
    buildSprite('spriteA', { base: 'a-base.png' }, [
      {
        name: 'Eclipse',
        condition: 'eclipse == 1',
        sprites: { base: 'eclipse-base.png' } as never,
      },
    ]);
    const pack = getActivePlayerPosePack('male', firstModIndex, undefined, undefined, {
      eclipse: 1,
    });
    expect(pack.idle).toBe('eclipse-base.png');
  });

  it('exposes the active variant poses for combat and crafting', () => {
    buildSprite('spriteA', { base: 'a-base.png' }, [
      {
        name: 'Override',
        sprites: {
          base: 'override-base.png',
          aggressive: 'override-agg.png',
          defensive: 'override-def.png',
          hit: 'override-hit.png',
          offensive: 'override-off.png',
          support: 'override-sup.png',
          utility: 'override-util.png',
          craftingSupport: 'override-craftSup.png',
          craftingStabilize: 'override-craftStab.png',
          craftingRefine: 'override-craftRef.png',
          craftingFusion: 'override-craftFus.png',
        } as never,
      },
    ]);
    const pack = getActivePlayerPosePack('male', firstModIndex, undefined, undefined, {});
    expect(pack.aggressive).toBe('override-agg.png');
    expect(pack.hit).toBe('override-hit.png');
    expect(pack.craftingSupport).toBe('override-craftSup.png');
    expect(pack.craftingFusion).toBe('override-craftFus.png');
  });
});

describe('getPlayerImageCount', () => {
  beforeEach(() => {
    playerSpriteRegistry.clear();
  });

  it('counts the built-in roster plus mod sprites', () => {
    const before = getPlayerImageCount('male');
    playerSpriteRegistry.register({
      id: 'spriteA',
      name: 'spriteA',
      gender: 'male',
      sprites: { base: 'a-base.png' } as never,
    });
    expect(getPlayerImageCount('male')).toBe(before + 1);
  });

  it('reports a single portrait for a custom image path', () => {
    expect(getPlayerImageCount('male', 'custom.png')).toBe(1);
  });

  it('reports a single portrait for an uploaded idle image', () => {
    expect(getPlayerImageCount('male', undefined, { idle: 'idle.png' })).toBe(1);
  });
});

describe('getPlayerImageOptions', () => {
  beforeEach(() => {
    playerSpriteRegistry.clear();
  });

  it('shows eleven current appearances per sex by default', () => {
    const male = getPlayerImageOptions('male');
    const female = getPlayerImageOptions('female');
    expect(male).toHaveLength(11);
    expect(female).toHaveLength(11);
    expect(male.map((option) => option.id)).toEqual(
      expect.arrayContaining(['painted-gallant', 'sword-heir', 'poison-physician', 'crimson-heir']),
    );
    expect(female.map((option) => option.id)).toEqual(
      expect.arrayContaining([
        'silk-courtesan',
        'cold-sword-votary',
        'venom-maiden',
        'crimson-heiress',
      ]),
    );
    expect(male.some((option) => option.id.startsWith('legacy:'))).toBe(false);
    expect(female.some((option) => option.id.startsWith('legacy:'))).toBe(false);
  });

  it('appends legacy appearances only when requested', () => {
    expect(getPlayerImageOptions('male', true)).toHaveLength(26);
    expect(getPlayerImageOptions('female', true)).toHaveLength(27);
  });
});
