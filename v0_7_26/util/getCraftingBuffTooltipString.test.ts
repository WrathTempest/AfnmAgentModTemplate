import { describe, it, expect } from 'vitest';
import { flattenTranslations } from '../../shared/translations/format';
import { sealedVesselCauldronSIV } from '../data/items/cauldron/sealedVesselCauldron';
import { getCraftingBuffTooltipString } from './getCraftingBuffTooltipString';
import { CraftingBuff, CraftingBuffEffect } from '../types/craftingBuff';
import { Scaling } from '../types/stat';
import { applyHarmonyAugment } from './harmonyAugment';
import { setGlobalLanguage, setGlobalTranslations } from './translation';
import { loadTranslationFile } from './translationFiles';

// Minimal valid CraftingBuff fixture
function makeBuff(overrides: Partial<CraftingBuff> = {}): CraftingBuff {
  return {
    name: 'TestBuff',
    icon: 'test',
    canStack: false,
    stats: undefined,
    effects: [],
    stacks: 1,
    displayLocation: 'none',
    ...overrides,
  };
}

// Simple scalar Scaling value
function scaling(value: number): Scaling {
  return { value, stat: undefined };
}

// Scaling that references a stat (e.g. percentage of maxpool)
function scalingWithStat(value: number, stat: 'maxpool'): Scaling {
  return { value, stat };
}

// Local mirror of the production DEFAULT_VARIABLES so tests can override a
// single stat (e.g. intensity) without depending on the internal default.
const DEFAULT_VARIABLES = {
  control: 100,
  intensity: 100,
  stability: 100,
  maxstability: 100,
  pool: 100,
  maxpool: 100,
  completion: 0,
  perfection: 0,
  toxicity: 0,
  maxtoxicity: 100,
};

describe('getCraftingBuffTooltipString', () => {
  describe('empty buff', () => {
    it('returns empty string when buff has no effects and no tooltip', () => {
      const buff = makeBuff();
      expect(getCraftingBuffTooltipString(buff)).toBe('');
    });
  });

  describe('custom tooltip', () => {
    it('uses buff.tooltip when provided instead of auto-generating', () => {
      const buff = makeBuff({ tooltip: 'Custom tooltip text.' });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('Custom tooltip text');
    });
  });

  describe('completion effect', () => {
    it('generates correct tooltip for positive completion effect', () => {
      const effect: CraftingBuffEffect = { kind: 'completion', amount: scaling(10) };
      const buff = makeBuff({ effects: [effect] });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('completion');
      expect(result).toContain('10');
    });

    it('clamps negative completion to 0 when amount.value is positive', () => {
      const effect: CraftingBuffEffect = {
        kind: 'completion',
        amount: { value: 10, stat: undefined, scaling: 'someNegativeStat' },
      };
      const buff = makeBuff({ effects: [effect] });
      // With default variables, calculateActualNumber should return 10 (no scaling stat)
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('completion');
    });

    it('does not show a negative maximum when positive completion scales with negative intensity', () => {
      const buff = makeBuff({
        effects: [
          {
            kind: 'completion',
            amount: {
              value: 0.25,
              stat: 'intensity',
              scaling: 'stacks',
              max: { value: 5, stat: 'intensity' },
            },
          },
        ],
      });

      const result = getCraftingBuffTooltipString(buff, {
        variables: { ...DEFAULT_VARIABLES, intensity: -1118 },
      });

      expect(result).toContain('increase completion by');
      expect(result).toContain('maximum of <span class="tooltip-num">0</span>');
      expect(result).not.toContain('-5.59K');
    });
  });

  describe('perfection effect', () => {
    it('generates correct tooltip for perfection effect', () => {
      const effect: CraftingBuffEffect = { kind: 'perfection', amount: scaling(5) };
      const buff = makeBuff({ effects: [effect] });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('perfection');
      expect(result).toContain('5');
    });
  });

  describe('stability effect', () => {
    it('generates "restore stability" for positive stability', () => {
      const effect: CraftingBuffEffect = { kind: 'stability', amount: scaling(20) };
      const buff = makeBuff({ effects: [effect] });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('restore stability');
      expect(result).toContain('20');
    });

    it('generates "lose stability" for negative stability', () => {
      const effect: CraftingBuffEffect = { kind: 'stability', amount: scaling(-15) };
      const buff = makeBuff({ effects: [effect] });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('stability');
      expect(result).toContain('15');
    });
  });

  describe('maxStability effect', () => {
    it('generates "restore maximum stability" for positive maxStability', () => {
      const effect: CraftingBuffEffect = { kind: 'maxStability', amount: scaling(10) };
      const buff = makeBuff({ effects: [effect] });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('maximum stability');
      expect(result).toContain('10');
    });

    it('generates "reduce maximum stability" for negative maxStability', () => {
      const effect: CraftingBuffEffect = { kind: 'maxStability', amount: scaling(-10) };
      const buff = makeBuff({ effects: [effect] });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('reduce maximum stability');
      expect(result).toContain('10');
    });
  });

  describe('pool effect', () => {
    it('generates "restore Qi Pool" with absolute amount', () => {
      const effect: CraftingBuffEffect = { kind: 'pool', amount: scaling(30) };
      const buff = makeBuff({ effects: [effect] });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('Qi Pool');
      expect(result).toContain('30');
    });

    it('generates percentage when amount.stat is maxpool', () => {
      const effect: CraftingBuffEffect = {
        kind: 'pool',
        amount: scalingWithStat(0.5, 'maxpool'),
      };
      const buff = makeBuff({ effects: [effect] });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('Qi Pool');
      expect(result).toContain('50%');
    });
  });

  describe('negate effect', () => {
    it('generates "remove all stacks" for negate', () => {
      const effect: CraftingBuffEffect = { kind: 'negate' };
      const buff = makeBuff({ effects: [effect] });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('remove all stacks');
    });
  });

  describe('addStack effect', () => {
    it('generates "gain a stack" for stacks.value === 1', () => {
      const effect: CraftingBuffEffect = { kind: 'addStack', stacks: scaling(1) };
      const buff = makeBuff({ effects: [effect] });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('gain a stack');
    });

    it('generates "lose a stack" for stacks.value === -1', () => {
      const effect: CraftingBuffEffect = { kind: 'addStack', stacks: scaling(-1) };
      const buff = makeBuff({ effects: [effect] });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('lose a stack');
    });

    it('generates "gain N stacks" for stacks.value > 1', () => {
      const effect: CraftingBuffEffect = { kind: 'addStack', stacks: scaling(3) };
      const buff = makeBuff({ effects: [effect] });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('gain');
      expect(result).toContain('3');
      expect(result).toContain('stacks');
    });

    it('generates "lose N stacks" for stacks.value < -1', () => {
      const effect: CraftingBuffEffect = { kind: 'addStack', stacks: scaling(-2) };
      const buff = makeBuff({ effects: [effect] });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('lose');
      expect(result).toContain('2');
      expect(result).toContain('stacks');
    });
  });

  describe('changeToxicity effect', () => {
    it('generates "cleanse toxicity" for positive amount (cleanse direction)', () => {
      const effect: CraftingBuffEffect = { kind: 'changeToxicity', amount: scaling(10) };
      const buff = makeBuff({ effects: [effect] });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('cleanse toxicity');
      expect(result).toContain('10');
    });

    it('generates "gain toxicity" for negative amount', () => {
      const effect: CraftingBuffEffect = { kind: 'changeToxicity', amount: scaling(-5) };
      const buff = makeBuff({ effects: [effect] });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('toxicity');
      expect(result).toContain('5');
    });
  });

  describe('createBuff effect', () => {
    it('generates "gain N of BuffName" for createBuff', () => {
      const innerBuff = makeBuff({ name: 'InnerBuff' });
      const effect: CraftingBuffEffect = {
        kind: 'createBuff',
        buff: innerBuff,
        stacks: scaling(2),
      };
      const buff = makeBuff({ effects: [effect] });
      const addedBuffs: CraftingBuff[] = [];
      const result = getCraftingBuffTooltipString(buff, {
        addBuff: (b) => addedBuffs.push(b),
      });
      expect(result).toContain('gain');
      expect(result).toContain('2');
      expect(addedBuffs).toHaveLength(1);
      expect(addedBuffs[0].name).toBe('InnerBuff');
    });
  });

  describe('multiple effects', () => {
    it('joins multiple effects with "and"', () => {
      const buff = makeBuff({
        effects: [
          { kind: 'completion', amount: scaling(5) },
          { kind: 'perfection', amount: scaling(3) },
        ],
      });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('and');
      expect(result).toContain('completion');
      expect(result).toContain('perfection');
    });
  });

  describe('action blocks', () => {
    it('generates "On any action" prefix for main effects', () => {
      const buff = makeBuff({
        effects: [{ kind: 'completion', amount: scaling(5) }],
      });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('On any action');
    });

    it('generates "On crafting start" for onCraftingStartEffects', () => {
      const buff = makeBuff({
        onCraftingStartEffects: [{ kind: 'perfection', amount: scaling(3) }],
      });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('On crafting start');
    });

    it('generates "On fusion actions" for onFusion effects', () => {
      const buff = makeBuff({
        onFusion: [{ kind: 'completion', amount: scaling(5) }],
      });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('On fusion actions');
    });

    it('generates "On refine actions" for onRefine effects', () => {
      const buff = makeBuff({
        onRefine: [{ kind: 'stability', amount: scaling(10) }],
      });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('On refine actions');
    });

    it('generates "On support actions" for onSupport effects', () => {
      const buff = makeBuff({
        onSupport: [{ kind: 'perfection', amount: scaling(4) }],
      });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('On support actions');
    });

    it('generates "On stabilize actions" for onStabilize effects', () => {
      const buff = makeBuff({
        onStabilize: [{ kind: 'pool', amount: scaling(20) }],
      });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('On stabilize actions');
    });
  });

  describe('rawTemplate option', () => {
    it('returns template with placeholders when rawTemplate is true', () => {
      const buff = makeBuff({
        effects: [{ kind: 'completion', amount: scaling(10) }],
      });
      const result = getCraftingBuffTooltipString(buff, { rawTemplate: true });
      // rawTemplate returns the un-translated, un-substituted template
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    });
  });

  describe('output format', () => {
    it('capitalizes output', () => {
      const buff = makeBuff({
        effects: [{ kind: 'completion', amount: scaling(5) }],
      });
      const result = getCraftingBuffTooltipString(buff);
      expect(result[0]).toBe(result[0].toUpperCase());
    });

    it('ends output with a period', () => {
      const buff = makeBuff({
        effects: [{ kind: 'completion', amount: scaling(5) }],
      });
      const result = getCraftingBuffTooltipString(buff);
      expect(result.endsWith('.')).toBe(true);
    });
  });

  describe('upgrade bonus display (X (+Y) format)', () => {
    it('uses the shipped Chinese Sealed Vessel tooltip with an inscription bonus', async () => {
      const cauldron = structuredClone(sealedVesselCauldronSIV);
      cauldron.harmonyAugment = { type: 'inscription', quality: 8 };
      applyHarmonyAugment(cauldron);
      const buff = cauldron.buffs?.[0]?.buff;
      if (!buff) throw new Error('Missing Sealed Vessel crafting buff');

      setGlobalTranslations(flattenTranslations(await loadTranslationFile('zh-CN')));
      setGlobalLanguage('zh-CN');
      try {
        const result = getCraftingBuffTooltipString(buff);
        expect(result).toContain('最大稳定度每次行动都会降低');
        expect(result).toContain('完成度提升');
        expect(result).toContain('完美度提升');
        expect(result).toContain('<span class="tooltip-num">419</span>');
        expect(result).toContain('(+119)');
        expect(result).toContain('<span class="tooltip-num">300</span>');
      } finally {
        setGlobalLanguage('en');
        setGlobalTranslations({});
      }
    });

    // Reproduction for issue #7917: effects that have been augmented by a
    // harmony upgrade (e.g. "Outer World's Invasion" toxicity doubled by
    // Spiritual Resonance Harmony) should show the base value X with the
    // upgrade bonus Y in parentheses, not just the post-upgrade value.
    it('shows the upgrade bonus in (+Y) format when baseValue differs from current value', () => {
      const buff = makeBuff({
        tooltip: 'Cleanse {changeToxicity.amount} Toxicity.',
        effects: [
          {
            kind: 'changeToxicity',
            amount: scaling(20),
          },
        ],
      });
      // Simulate the harmony-augment upgrade having doubled the original 10
      // base value to 20. The tooltip should reveal the original 10 as the
      // base and the 10 increase as the bonus.
      const effect = buff.effects[0];
      if (effect.kind !== 'changeToxicity') {
        throw new Error('Test fixture expected a changeToxicity effect');
      }
      effect.amount.baseValue = 10;
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('20');
      expect(result).toContain('(+10)');
    });

    it('reports a cost reduction as a discount, not as a giant gain', () => {
      // Costs are authored negative and rendered positive ("spend 10 Qi Pool"),
      // so the base snapshot has to be flipped to match before diffing. Left
      // unflipped, a harmony that cut a 10-pool cost to 8 read as "8 (+18)".
      const buff = makeBuff({
        tooltip: 'Spend {pool.amount} Qi Pool.',
        onFusion: [
          {
            kind: 'pool',
            amount: scaling(-8),
          },
        ],
      });
      const effect = buff.onFusion?.[0];
      if (!effect || effect.kind !== 'pool') {
        throw new Error('Test fixture expected a pool effect');
      }
      effect.amount.baseValue = -10;
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('8');
      expect(result).toContain('(-2)');
      expect(result).not.toContain('(+18)');
    });

    it('colours a cost-reduction bonus green so the discount reads as positive', () => {
      // Reproduction for ui-SHould-be-green (#8038): the recipe-screen tooltip
      // for the Pressure Forge Cauldron S shows the post-upgrade pool cost
      // with a "(-6)" delta appended, but the delta is rendered as plain
      // cream text instead of green, so a player scanning the tooltip cannot
      // tell at a glance that the harmony's stat discount is a beneficial
      // change. Cost reductions should colour the diff like other positive
      // changes; cost increases should colour it red. finalizeTooltip
      // expands <good>/<bad> tags into spans, so the rendered string carries
      // the literal green/red colour the UI paints it with.
      const buff = makeBuff({
        tooltip: 'Spend {pool.amount} Qi Pool.',
        onFusion: [
          {
            kind: 'pool',
            amount: scaling(-4),
          },
        ],
      });
      const effect = buff.onFusion?.[0];
      if (!effect || effect.kind !== 'pool') {
        throw new Error('Test fixture expected a pool effect');
      }
      effect.amount.baseValue = -10;
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('(-6)');
      expect(result).toContain('#32cd32'); // good = green
      expect(result).not.toContain('#ff6347'); // not bad = not red
    });

    it('omits the (+Y) suffix when no upgrade bonus exists', () => {
      const buff = makeBuff({
        tooltip: 'Cleanse {changeToxicity.amount} Toxicity.',
        effects: [
          {
            kind: 'changeToxicity',
            amount: scaling(10),
          },
        ],
      });
      const result = getCraftingBuffTooltipString(buff);
      expect(result).toContain('10');
      expect(result).not.toContain('(+0)');
      expect(result).not.toContain('(+10)');
    });

    it('scales the (+Y) bonus by the stat when the amount has stat scaling (#8528)', () => {
      // Reproduction for issue #8528: the Sealed Vessel Cauldron S (IV) shows
      // its stabilize completion/perfection tooltip with a misleadingly huge
      // "(+Y)" bonus when the cauldron has been augmented by an inscription
      // (or eccentric-decree) harmony. The bonus is `changeNum - baseValue`,
      // where changeNum is the fully stat-scaled value (3.6 × intensity 651.9
      // ≈ 2,346) and baseValue is the raw pre-harmony value (3). The diff
      // (~2,343) reads as if the harmony added the entire evaluated amount,
      // dwarfing the real 20% harmony contribution (~391). The bonus should
      // be the harmony's share of the stat-scaled value, not the entire
      // evaluated value minus the tiny raw base.
      const buff = makeBuff({
        tooltip: 'Increase completion by {completion.amount}.',
        effects: [
          {
            kind: 'completion',
            amount: { value: 3.6, stat: 'intensity', baseValue: 3 },
          },
        ],
      });
      const result = getCraftingBuffTooltipString(buff, {
        variables: { ...DEFAULT_VARIABLES, intensity: 651.9 },
      });
      // The full evaluated value should be ~2,346 (3.6 × 651.9, floored),
      // rendered as '2.35K' by formatNumber's compact notation (see
      // formatNumber.test.ts and frigidSoulPill.test.ts for the contract).
      expect(result).toContain('2.35K');
      // The bonus should reflect the harmony's 20% share of the stat-scaled
      // base (~391), NOT changeNum - rawBase (~2,343).
      expect(result).toContain('(+391)');
      expect(result).not.toContain('(+2343)');
    });
  });
});
