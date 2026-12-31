import { describe, expect, it } from 'vitest';
import { sixSchoolsCompendium } from './sixSchoolsCompendium';
import { evalExp } from '../../../util/evalExpNoFloor';
import type { ChoiceStep, EventStep } from '../../../types/event';

const isChoice = (step: EventStep): step is ChoiceStep => step.kind === 'choice';

const visibleChoices = (
  step: ChoiceStep | undefined,
  flags: Record<string, number>,
): { text: string }[] => {
  if (!step) return [];
  return step.choices
    .filter((c) => !c.showCondition || evalExp(c.showCondition, flags))
    .map((c) => ({ text: String(c.text) }));
};

describe('sixSchoolsCompendium - reread accounts (issue #11074)', () => {
  it('keeps every account selectable after each has already been read', () => {
    const readAction = sixSchoolsCompendium.actions?.find((a) => a.name === 'Read');
    expect(readAction, 'compendium must expose a Read action').toBeDefined();
    const outerChoice = readAction!.event.find(isChoice);
    expect(outerChoice, 'event must contain the outer choice').toBeDefined();
    const readAnAccount = outerChoice!.choices.find((c) =>
      /Read an account/i.test(String(c.text)),
    );
    expect(readAnAccount, 'outer choice must include "Read an account"').toBeDefined();
    const innerChoice = readAnAccount!.children.find(isChoice);
    expect(innerChoice, 'Read an account must lead to an inner choice').toBeDefined();

    const accountChoices = innerChoice!.choices.filter(
      (c) => !/close the collection/i.test(String(c.text)),
    );
    expect(accountChoices.length, 'compendium must expose six accounts').toBe(6);

    const allReadFlags: Record<string, number> = {
      sixSchoolsCompendiumBloodAccountRead: 1,
      sixSchoolsCompendiumBlossomAccountRead: 1,
      sixSchoolsCompendiumFistAccountRead: 1,
      sixSchoolsCompendiumCloudAccountRead: 1,
      sixSchoolsCompendiumWeaponAccountRead: 1,
      sixSchoolsCompendiumCelestialAccountRead: 1,
    };

    const visible = visibleChoices(innerChoice, allReadFlags);
    const visibleAccountCount = visible.filter(
      (c) => !/close the collection/i.test(c.text),
    ).length;
    expect(
      visibleAccountCount,
      'all six accounts must remain visible after they have been read',
    ).toBe(6);
    expect(
      visible.some((c) => c.text === String(accountChoices[0].text)),
      'a previously-read account must still appear in the choice list',
    ).toBe(true);
  });
});
