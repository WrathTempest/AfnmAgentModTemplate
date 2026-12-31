/**
 * The enfeebling concoction applies a `techniqueAmplifierEffects` debuff that
 * reduces the afflicted entity's outgoing damage. The realm-based reduction
 * is 5% + 2% per realm tier, and stacks only set the debuff's duration (one
 * stack consumed per round). This test exercises `getBuffTooltipString`
 * directly so the auto-generated tooltip is verified to render the right
 * reduction percent per realm and never leak an unsubstituted placeholder
 * (issue #10416).
 */
import { describe, expect, it } from 'vitest';
import { enfeeblingConcoctions } from './enfeeblingConcoction';
import { Realm, realms } from '../../../types/realm';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';

const buffFrom = (realm: Realm) => {
  const concoction = enfeeblingConcoctions.find((c) => c.realm === realm)!;
  const effect = concoction.effects[0];
  if (effect.kind !== 'buffTarget') throw new Error('expected buffTarget');
  if (typeof effect.buff === 'string') throw new Error('expected concrete buff');
  return effect.buff;
};

describe('Enfeebling Concoction tooltip generation (issue #10416)', () => {
  it('renders the realm-based reduction percent and duration text for every realm', () => {
    for (let i = 0; i < realms.length; i++) {
      const realm = realms[i];
      const reductionPercent = 5 + 2 * i;
      const tooltip = getBuffTooltipString(buffFrom(realm)).tooltip;

      // The amplifier's effective reduction percent for this realm.
      // The tooltip reads "reduce it by N%" (positive, not "-N%"), so the
      // wording distinguishes reductions from amplifications.
      expect(tooltip).toContain(`reduce it by `);
      expect(tooltip).toContain(`${reductionPercent}%`);
      expect(tooltip).not.toContain('amplify it by');
      expect(tooltip).not.toContain(`-${reductionPercent}%`);

      // The auto-generated amplifier line names the action it scales.
      expect(tooltip).toContain('deal damage');

      // The round effect renders as the debuff's duration rule.
      expect(tooltip).toContain('lose a stack');

      // Authored placeholders must all be substituted - no leftover tokens
      // like {amplifier.[0].percent} or {round.[0].amount}.
      expect(tooltip).not.toMatch(/\{[^}]+\}/);
    }
  });
});

