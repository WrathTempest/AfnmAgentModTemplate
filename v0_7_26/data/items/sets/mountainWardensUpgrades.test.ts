import { describe, expect, it } from 'vitest';
import { mountainWardensRobe, mountainWardensRobeVI } from '../clothing/mountainWardensRobe';
import { mountainWardensStaff, mountainWardensStaffVI } from '../artefacts/mountainWardensStaff';
import {
  mountainWardensTalisman,
  mountainWardensTalismanVI,
} from '../talisman/mountainWardensSeal';
import { mountainWardensSetBonus } from './mountainWardensRegalia';
import { getEquipmentSetPieceCount } from '../../../util/getEquipmentSetPieceCount';
import { getFullItem } from '../../../util/getFullItem';
import { collectItemUpgradeKeys, pickDefaultHarmony } from '../../../util/harmonyAugment';
import { getBuffTooltipString } from '../../../util/getBuffTooltipString';
import { sectTreasureVault } from '../../locations/sect/sectTreasureVault';
import { buildUpgradeResultItem } from '../../../screens/reforge/equipmentUpgradeUtils';

const pieces = [mountainWardensRobe, mountainWardensTalisman, mountainWardensStaff];
const upgraded = [mountainWardensRobeVI, mountainWardensTalismanVI, mountainWardensStaffVI];

describe('Mountain Warden equipment upgrades', () => {
  it('upgrades through the reforge path and preserves the chosen harmony', () => {
    for (const [index, item] of pieces.entries()) {
      const type = pickDefaultHarmony(item);
      if (!type) throw new Error('Missing default harmony');
      const base = getFullItem({
        name: item.name,
        hiddenPotential: 2,
        harmonyAugment: { type, quality: 4 },
      });
      const result = buildUpgradeResultItem(base);
      expect(result?.name).toBe(upgraded[index].name);
      expect(result?.harmonyAugment).toEqual({ type, quality: 2 });
      expect(result?.hiddenPotential).toBe(5);
      if (!result || !('setBonus' in result)) throw new Error('Expected set equipment upgrade');
      expect(result.setBonus).toEqual(mountainWardensSetBonus);
    }
  });
  it('registers each realm upgrade with potential and reachable harmony fields', () => {
    for (const item of [...pieces, ...upgraded]) {
      expect(getFullItem({ name: item.name }).name).toBe(item.name);
      expect(item.minimumPotential).toBe(item.realm === 'pillarCreation' ? 6 : 7);
      expect(pickDefaultHarmony(item)).toBeDefined();
      const keys = collectItemUpgradeKeys(item);
      for (const harmony of Object.values(item.upgradeHarmonies ?? {})) {
        expect(keys.has(harmony.upgradeKey)).toBe(true);
      }
    }
    upgraded.forEach((item, index) => expect(item.upgradedFrom).toBe(pieces[index]));
  });

  it('grants all three pieces with hidden potential directly from one vault purchase', () => {
    const offering = sectTreasureVault.itemPool.pillarCreation.find(
      (item) => item.displayName === "Mountain Warden's Regalia",
    );
    expect(offering?.cost).toBe(4);
    expect(offering?.rewards.map((item) => item.name)).toEqual(pieces.map((item) => item.name));
    for (const reward of offering?.rewards ?? []) {
      expect(reward.hiddenPotential).toBe(6);
      expect(reward.harmonyAugment).toBeUndefined();
    }
  });

  it('counts every mixed-realm combination as three pieces without counting duplicates twice', () => {
    for (let combination = 0; combination < 8; combination++) {
      const equipment = pieces.map((item, index) =>
        combination & (1 << index) ? upgraded[index] : item,
      );
      expect(getEquipmentSetPieceCount(mountainWardensSetBonus, equipment)).toBe(3);
      expect(getEquipmentSetPieceCount(mountainWardensSetBonus, [...equipment, ...upgraded])).toBe(
        3,
      );
      expect(getEquipmentSetPieceCount(mountainWardensSetBonus, equipment.slice(0, 2))).toBe(2);
      for (const item of equipment) expect(item.setBonus).toBe(mountainWardensSetBonus);
    }
  });

  it('upgrades both staff hits through its harmony', () => {
    const staff = getFullItem({
      name: mountainWardensStaff.name,
      harmonyAugment: { type: 'eccentricDecree', quality: 4 },
    });
    if (staff.kind !== 'artefact') throw new Error('Expected staff');
    for (const technique of staff.techniques) {
      for (const effect of technique.effects) {
        if (effect.kind !== 'damage') throw new Error('Expected damage');
        expect(effect.amount.value).toBeCloseTo(2.4);
      }
    }
  });

  it('shows harmony-scaled robe mitigation and seal disruption percentages', () => {
    const robe = getFullItem({
      name: mountainWardensRobe.name,
      harmonyAugment: { type: 'forge', quality: 4 },
    });
    const seal = getFullItem({
      name: mountainWardensTalisman.name,
      harmonyAugment: { type: 'resonance', quality: 4 },
    });
    if (robe.kind !== 'clothing' || seal.kind !== 'talisman') throw new Error('Expected equipment');
    for (const item of [robe, seal]) {
      const buff = item.buffs?.[0].buff;
      if (!buff) throw new Error('Missing equipment buff');
      const text = getBuffTooltipString(buff).tooltip;
      expect(text).toContain('18%');
      expect(text).not.toMatch(/\{[^}]+\}/);
    }
  });

  it('limits Warden’s Resolve to two stacks per hit at quality 18', () => {
    for (const name of [mountainWardensRobe.name, mountainWardensRobeVI.name]) {
      const robe = getFullItem({
        name,
        harmonyAugment: { type: 'inscription', quality: 18 },
      });
      if (robe.kind !== 'clothing') throw new Error('Expected clothing');
      const effect = robe.buffs?.[0].buff.triggeredBuffEffects?.[0].effects[0];
      expect(effect).toMatchObject({ kind: 'buffSelf', amount: { value: 2 } });
    }
  });
});
