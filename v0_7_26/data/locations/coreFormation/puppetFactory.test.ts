import { describe, expect, it, vi } from 'vitest';
import { EventStep } from '../../../types';
import { evalExpNoFloor } from '../../../util/evalExpNoFloor';
import { flourishingPuppets } from '../../items/artefacts/flourishingPuppet';
import {
  chromaticCrystalVI,
  crystalsVIMap,
  delveCrystalVI,
  shadowCrystalVI,
} from '../../items/technique/crystal';
import {
  puppetFactoryExpansion,
  puppetFactoryExpansionCompleted,
  puppetFactoryExpansionDiscovered,
  puppetFactoryExpansionPuzzle,
} from '../../quests/coreFormationLocations/puppetFactoryExpansionQuest';
import { puppetFactoryUpgradeCompleted } from '../../quests/coreFormationLocations/puppetFactoryUpgradeQuest';
import {
  puppetFactory,
  puppetFactoryLifeFlourishingFrame,
  puppetFactoryPuppetReady,
} from './puppetFactory';

// Combat encounters and crystal technique rolls are unrelated to production.
// Keep their full catalogs out of this event-data regression test.
vi.mock('../../monsters/coreFormation/azuriteAutomaton', () => ({ azuriteAutomaton: {} }));
vi.mock('../../monsters/coreFormation/sealedAzuriteBulwark', () => ({ sealedAzuriteBulwark: {} }));
vi.mock('../../monsters/coreFormation/azuriteOverseer', () => ({ azuriteOverseer: {} }));
vi.mock('../../techniques/techniques', () => ({ techniques: [] }));
vi.mock('../../techniques/none/delve/delveTechniques', () => ({ crystalDelveTechniques: [] }));

const building = puppetFactory.buildings?.find((entry) => entry.kind === 'custom');
if (!building || building.kind !== 'custom') throw new Error('Missing manufactory building');
const rootBranches = building.eventSteps.flatMap((step) =>
  step.kind === 'conditional' ? step.branches : [],
);

const findGiveItem = (steps: EventStep[]) => {
  const step = steps.find((entry) => entry.kind === 'giveItem');
  if (!step || step.kind !== 'giveItem') throw new Error('Missing puppet attunement');
  return step;
};

const readyBranch = rootBranches.find(
  (branch) => branch.condition === `${puppetFactoryPuppetReady} == 1`,
);
const selection = readyBranch?.children.find((step) => step.kind === 'conditional');
if (!selection || selection.kind !== 'conditional') throw new Error('Missing puppet selection');

describe('Life Flourishing manufactory progression', () => {
  it('offers the quest only after the old upgrade and reaching Life Flourishing', () => {
    const discovery = rootBranches.find((branch) =>
      branch.children.some(
        (step) => step.kind === 'quest' && step.quest === puppetFactoryExpansion.name,
      ),
    );
    if (!discovery) throw new Error('Missing expansion discovery');
    for (const realm of [5, 6, 7]) {
      for (const upgraded of [0, 1]) {
        for (const discovered of [0, 1]) {
          expect(
            Boolean(
              evalExpNoFloor(discovery.condition, {
                realm,
                lifeFlourishing: 6,
                [puppetFactoryUpgradeCompleted]: upgraded,
                [puppetFactoryExpansionDiscovered]: discovered,
              }),
            ),
          ).toBe(realm >= 6 && upgraded === 1 && discovered === 0);
        }
      }
    }
    expect(puppetFactoryExpansionPuzzle.failure).toContainEqual({
      kind: 'exit',
      preventQuestStepCompletion: true,
    });
    expect(
      puppetFactoryExpansionPuzzle.failure.some(
        (step) => step.kind === 'flag' && step.flag === puppetFactoryExpansionCompleted,
      ),
    ).toBe(false);
  });

  it('keeps existing unfinished frames on the old crystal selection after expansion', () => {
    const choicesFor = (expanded: number, newFrame: number) => {
      const branch = selection.branches.find((entry) =>
        Boolean(
          evalExpNoFloor(entry.condition, {
            [puppetFactoryUpgradeCompleted]: 1,
            [puppetFactoryExpansionCompleted]: expanded,
            [puppetFactoryLifeFlourishingFrame]: newFrame,
          }),
        ),
      );
      if (!branch) throw new Error('Missing eligible attunement branch');
      return findGiveItem(branch.children);
    };
    expect(choicesFor(1, 0).itemNames).toEqual(choicesFor(0, 0).itemNames);
    expect(choicesFor(1, 0).itemNames).not.toContain(crystalsVIMap.blood.name);
    expect(choicesFor(0, 1).itemNames).not.toContain(crystalsVIMap.blood.name);
    expect(choicesFor(1, 1).itemNames).toEqual([
      ...Object.values(crystalsVIMap).map((crystal) => crystal.name),
      chromaticCrystalVI.name,
      shadowCrystalVI.name,
      delveCrystalVI.name,
    ]);
  });

  it('charges for a new frame once and leaves lower-tier construction available', () => {
    const production = rootBranches.find(
      (branch) =>
        branch.condition ===
        `${puppetFactoryPuppetReady} == 0 && ${puppetFactoryExpansionCompleted} == 1`,
    );
    if (!production) throw new Error('Missing expanded production branch');
    const choice = production?.children.find((step) => step.kind === 'choice');
    if (!choice || choice.kind !== 'choice') throw new Error('Missing expanded production');
    const frame = choice.choices.find((entry) =>
      entry.children.some(
        (step) => step.kind === 'flag' && step.flag === puppetFactoryLifeFlourishingFrame,
      ),
    );
    if (!frame || frame.condition?.kind !== 'multiple')
      throw new Error('Missing frame material requirements');
    for (const requirement of frame.condition.conditions) {
      if (requirement.kind !== 'item') throw new Error('Unexpected frame requirement');
      expect(frame.children).toContainEqual({
        kind: 'removeItem',
        item: requirement.item,
        amount: String(requirement.amount),
      });
    }
    expect(frame.condition.conditions).toHaveLength(3);
    expect(frame.children).toContainEqual({
      kind: 'flag',
      flag: puppetFactoryPuppetReady,
      value: '1',
      global: true,
    });
    expect(choice.choices.some((entry) => entry.text === 'Use the Pillar Creation workshop')).toBe(
      true,
    );
    expect(
      evalExpNoFloor(production.condition, {
        [puppetFactoryPuppetReady]: 1,
        [puppetFactoryExpansionCompleted]: 1,
      }),
    ).toBeFalsy();
  });

  it('grants each registered tier VI puppet and clears the frame only on successful attunement', () => {
    const attunement = findGiveItem(selection.branches[0].children);
    expect(flourishingPuppets).toHaveLength(9);
    expect(new Set(attunement.itemNames).size).toBe(9);
    expect(
      attunement.branches.find((branch) => branch.item === delveCrystalVI.name)?.children,
    ).toContainEqual({
      kind: 'addItem',
      item: { name: 'Flourishing Puppet (Soul)', hiddenPotential: 6 },
      amount: '1',
    });
    for (const branch of attunement.branches) {
      const reward = branch.children.find((step) => step.kind === 'addItem');
      if (!reward || reward.kind !== 'addItem') throw new Error('Missing puppet reward');
      const puppet = flourishingPuppets.find((item) => item.name === reward.item.name);
      if (!puppet) throw new Error('Unregistered puppet reward');
      expect(puppet.realm).toBe('lifeFlourishing');
      expect(puppet.techniques).toHaveLength(8);
      expect(reward.item.hiddenPotential).toBe(6);
      expect(branch.children.filter((step) => step.kind === 'removeItem')).toEqual([
        { kind: 'removeItem', item: { name: branch.item }, amount: '1' },
      ]);
      for (const flag of [puppetFactoryPuppetReady, puppetFactoryLifeFlourishingFrame]) {
        expect(branch.children).toContainEqual({ kind: 'flag', flag, value: '0', global: true });
      }
    }
    expect(
      attunement.cancel.some(
        (step) => step.kind === 'flag' || step.kind === 'removeItem' || step.kind === 'addItem',
      ),
    ).toBe(false);
    expect(attunement.cancel).toContainEqual({ kind: 'exit' });
  });
});
