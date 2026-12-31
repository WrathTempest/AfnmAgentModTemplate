import { describe, expect, it, vi } from 'vitest';
import type { Action } from 'redux';
import { techniqueMap } from '../data/techniques/techniques';
import { mountainWardensRobe } from '../data/items/clothing/mountainWardensRobe';
import type { EquipmentAttunement, ItemDesc } from '../types/item';
import type { InventoryState } from '../types/reduxState';
import type { Technique } from '../types/technique';
import { applyTechniqueAttunements, techniqueFromKnown } from './techniqueFromKnown';
import { getAttunementMastery, getEquippedAttunements } from './attunements';
import { getItemKey, itemsMatch } from './itemMatching';
import { getFullItem } from './getFullItem';
import {
  doAddItem,
  doAddItemBatch,
  doAddStorageItemBatch,
  doRemoveItem,
} from '../store/slices/inventorySlice';
import playerReducer from '../store/slices/playerSlice';
import {
  createPlayerCombatEntity,
  createPlayerCombatTooltipEntity,
} from './createPlayerCombatEntity';
import { equipClothing } from './equipUtils';
import { equipItemAction } from '../store/equipAction';
import {
  buildReforgeResultItem,
  buildRetargetResultItem,
} from '../screens/reforge/equipmentUpgradeUtils';

const power: EquipmentAttunement = { technique: 'Advancing Fist', mastery: 'basePower' };
const flow: EquipmentAttunement = { technique: 'Advancing Fist', mastery: 'stacks' };
const damageValue = (technique: Technique): number | undefined => {
  const damage = technique.effects.find((effect) => effect.kind === 'damage');
  return damage?.amount.value;
};
const makePlayer = () => ({
  ...playerReducer(undefined, { type: '@@init' }).player,
  knownTechniques: [{ name: 'Advancing Fist' }],
  stances: [{ name: 'Test', techniques: ['Advancing Fist'] }],
  clothing: { name: mountainWardensRobe.name, attunements: [power] },
});

describe('equipment attunements', () => {
  it('never falls back to lower or higher tiers when incandescent is missing', () => {
    const base = techniqueMap[power.technique];
    const upgrades = base.upgradeMasteries?.[power.mastery];
    if (!upgrades) throw new Error('Missing test upgrade');
    expect(getAttunementMastery(base, power.mastery)).toBe(upgrades.incandescent);
    const withoutIncandescent: Technique = {
      ...base,
      upgradeMasteries: { [power.mastery]: { ...upgrades, incandescent: undefined } },
    };
    expect(upgrades.mundane).toBeDefined();
    expect(upgrades.transcendent).toBeDefined();
    expect(getAttunementMastery(withoutIncandescent, power.mastery)).toBeUndefined();
  });

  it('uses exactly the incandescent grade', () => {
    const base = techniqueFromKnown({ name: power.technique });
    const upgraded = applyTechniqueAttunements(base, [power]);
    expect(damageValue(upgraded)).toBeCloseTo(0.85 * 1.25);
    const buff = applyTechniqueAttunements(base, [flow]).effects.find(
      (effect) => effect.kind === 'buffSelf',
    );
    expect(buff?.amount.value).toBe(2);
    expect(getAttunementMastery(base, flow.mastery)?.kind).toBe('upgrade');
    expect(damageValue(base)).toBe(0.85);
    expect(damageValue(techniqueMap[power.technique])).toBe(0.85);
  });

  it('combines with the technique’s existing mastery and enhancement', () => {
    const mastered = techniqueFromKnown({
      name: power.technique,
      enhancement: 7,
      mastery: [
        { name: 'missing', tier: 'mundane' },
        { name: 'missing', tier: 'mundane' },
        { name: 'missing', tier: 'mundane' },
        { name: 'basePower', tier: 'incandescent' },
      ],
    });
    const attuned = applyTechniqueAttunements(mastered, [power]);
    expect(damageValue(attuned)).toBeCloseTo(0.85 * 1.25 * 1.25);
    expect(attuned.enhancement).toBe(7);
    expect(attuned.mastery).toEqual(mastered.mastery);
  });

  it('only applies the first attunement for a technique and never reapplies it on hover', () => {
    const base = techniqueFromKnown({ name: power.technique });
    const attuned = applyTechniqueAttunements(base, [power, power]);
    expect(damageValue(attuned)).toBeCloseTo(0.85 * 1.25);
    expect(attuned.appliedAttunements).toEqual([power.mastery]);
    expect(applyTechniqueAttunements(attuned, [power, power])).toBe(attuned);
    expect(applyTechniqueAttunements(attuned, [power, power, power])).toBe(attuned);
    expect(applyTechniqueAttunements(base, [power, flow]).effects).toEqual(attuned.effects);
    const flowFirst = applyTechniqueAttunements(base, [flow, power]);
    expect(damageValue(flowFirst)).toBe(damageValue(base));
    expect(flowFirst.effects.find((effect) => effect.kind === 'buffSelf')?.amount.value).toBe(2);
    expect(flowFirst.appliedAttunements).toEqual([flow.mastery]);
  });

  it('ignores missing upgrades and other techniques safely', () => {
    const base = techniqueFromKnown({ name: power.technique });
    expect(
      applyTechniqueAttunements(base, [
        { technique: power.technique, mastery: 'removed-upgrade' },
        { technique: 'Wait', mastery: power.mastery },
      ]),
    ).toBe(base);
  });

  it('rejects transcendent-only attunements while preserving normal mastery', () => {
    const base = techniqueFromKnown({
      name: 'Puppet Polarization',
      mastery: [
        { name: 'missing', tier: 'mundane' },
        { name: 'missing', tier: 'mundane' },
        { name: 'missing', tier: 'mundane' },
        { name: 'stacks', tier: 'incandescent' },
      ],
    });
    const attunements = [
      { technique: base.name, mastery: 'inversion' },
      { technique: base.name, mastery: 'stacks' },
    ];
    const attuned = applyTechniqueAttunements(base, attunements);
    expect(getAttunementMastery(techniqueMap[base.name], 'inversion')).toBeUndefined();
    expect(attuned).toBe(base);
    expect(applyTechniqueAttunements(attuned, attunements)).toBe(attuned);
    expect(attuned.appliedAttunements).toBeUndefined();
    expect(attuned.mastery).toEqual(base.mastery);
  });

  it('includes priority within a technique and multiplicity in item identity', () => {
    const plain: ItemDesc = { name: mountainWardensRobe.name };
    const first = { ...plain, attunements: [power, flow] };
    const reordered = { ...plain, attunements: [flow, power] };
    expect(itemsMatch(first, reordered)).toBe(false);
    expect(getItemKey(first)).not.toBe(getItemKey(reordered));
    const otherTechnique = { technique: 'Puppet Polarization', mastery: 'inversion' };
    expect(
      itemsMatch(
        { ...plain, attunements: [power, otherTechnique] },
        { ...plain, attunements: [otherTechnique, power] },
      ),
    ).toBe(true);
    for (const other of [
      plain,
      { ...plain, attunements: [power] },
      { ...plain, attunements: [flow, flow] },
    ]) {
      expect(itemsMatch(first, other)).toBe(false);
      expect(getItemKey(first)).not.toBe(getItemKey(other));
    }
    expect(getItemKey({ ...plain, attunements: [] })).toBe(getItemKey(plain));
  });

  it('preserves attunements through inventory, storage, resolution and equipment swaps', () => {
    const inventory: InventoryState = { items: [], storage: [], recipes: [], money: 0, favour: 0 };
    const item = { name: mountainWardensRobe.name, stacks: 1, attunements: [power] };
    doAddItem(inventory, item);
    doAddItemBatch(inventory, [
      { ...item, attunements: [flow] },
      { ...item, attunements: undefined },
      item,
    ]);
    expect(inventory.items).toHaveLength(3);
    expect(inventory.items[0]).toMatchObject({ stacks: 2, attunements: [power] });
    doAddStorageItemBatch(inventory, [item, { ...item, attunements: [flow] }]);
    expect(inventory.storage).toHaveLength(2);
    const resolved = getFullItem(inventory.items[0]);
    expect(resolved.attunements).toEqual([power]);
    expect(resolved.attunements).not.toBe(inventory.items[0].attunements);
    const dispatch = vi.fn((action: Action) => {
      if (equipItemAction.match(action)) {
        expect(action.payload.player.clothing?.attunements).toEqual([power]);
        expect(action.payload.removeFromInventory?.attunements).toEqual([power]);
      }
    });
    equipClothing(resolved, { ...makePlayer(), clothing: undefined }, dispatch);
    expect(dispatch).toHaveBeenCalledOnce();
    doRemoveItem(inventory, item);
    expect(inventory.items[0].stacks).toBe(1);
    expect(inventory.items[1].attunements).toEqual([flow]);
  });

  it('resolves equipped upgrades for combat and lazy tooltip entities, and removes them on unequip', () => {
    const player = makePlayer();
    expect(getEquippedAttunements(player)).toEqual([power]);
    for (const build of [createPlayerCombatEntity, createPlayerCombatTooltipEntity]) {
      const entity = build(player, { previous: {} });
      expect(entity.attunements).toEqual([power]);
      expect(damageValue(entity.stance.techniques[0])).toBeCloseTo(0.85 * 1.25);
      expect(damageValue(entity.stances?.[0].techniques[0] ?? techniqueMap.Wait)).toBeCloseTo(
        0.85 * 1.25,
      );
      const unequipped = build({ ...player, clothing: undefined }, { previous: {} });
      expect(damageValue(unequipped.stance.techniques[0])).toBe(0.85);
    }
  });

  it('prioritizes clothing over later equipment and activates the next source on unequip', () => {
    const otherTechnique = { technique: 'Puppet Polarization', mastery: 'inversion' };
    const player = {
      ...makePlayer(),
      talismans: [{ name: 'Test talisman', attunements: [power, flow, otherTechnique] }],
      artefacts: [{ name: 'Test artefact', attunements: [flow] }],
      mount: { name: 'Test mount', attunements: [power] },
      cauldron: { name: 'Test cauldron', attunements: [power] },
      flame: { name: 'Test flame', attunements: [power] },
    };
    expect(getEquippedAttunements(player)).toEqual([power, otherTechnique]);
    const next = { ...player, clothing: undefined, talismans: [] };
    expect(getEquippedAttunements(next)).toEqual([flow]);
    expect(getEquippedAttunements({ ...next, artefacts: [] })).toEqual([power]);
    expect(getEquippedAttunements({ ...next, artefacts: [], mount: undefined })).toEqual([]);
  });

  it('uses the same single-attunement priority for combat and lazy tooltip entities', () => {
    const player = {
      ...makePlayer(),
      artefacts: [{ name: 'Yichan Voulge', attunements: [flow, power] }],
    };
    for (const build of [createPlayerCombatEntity, createPlayerCombatTooltipEntity]) {
      const entity = build(player, { previous: {} });
      expect(entity.attunements).toEqual([power]);
      expect(damageValue(entity.stance.techniques[0])).toBeCloseTo(0.85 * 1.25);
      const next = build({ ...player, clothing: undefined }, { previous: {} });
      expect(next.attunements).toEqual([flow]);
      expect(damageValue(next.stance.techniques[0])).toBe(0.85);
      expect(next.stance.techniques[0].appliedAttunements).toEqual([flow.mastery]);
    }
  });

  it('retains attunements through reforging and retargeting', () => {
    const base = getFullItem({
      name: mountainWardensRobe.name,
      attunements: [power],
      harmonyAugment: { type: 'forge', quality: 2 },
      hiddenPotential: 1,
    });
    expect(buildReforgeResultItem(base).attunements).toEqual([power]);
    expect(buildRetargetResultItem(base, 'resonance')?.attunements).toEqual([power]);
  });
});
