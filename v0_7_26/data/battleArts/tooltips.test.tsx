import { vitalReserve } from './blood/vitalReserve/vitalReserve';
import { crimsonBurden } from './blood/crimsonBurden/crimsonBurden';
import { warCadence } from './fist/warCadence/warCadence';
// @vitest-environment jsdom
import { cleanup, render, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  GameTooltipContext,
  INLINE_TOOLTIP_CONTEXT,
} from '../../components/tooltip/tooltipContext';
import { advancingPalm } from './fist/warCadence/advancingPalm';
import { goldenGuardian } from './fist/finisher/goldenGuardian';
import { goldenBeastDescent } from './fist/finisher/goldenBeastDescent';
import { thunderhead } from './cloud/finisher/thunderhead';
import { returningSpring } from './blossom/finisher/returningSpring';
import { spreadingHost } from './blossom/finisher/spreadingHost';
import { dominionOfSteel } from './weapon/finisher/dominionOfSteel';
import { eclipseDominion } from './celestial/finisher/eclipseDominion';
import { direOmen } from './fate/affliction/direOmen';
import { resonantDouble } from './illusion/resonantPrism/specials/resonantDouble';
import { tormentingOmen } from './fate/doom/tormentingOmen';
import { reckoningBrand } from './fate/doom/reckoningBrand';
import { scapegoat } from './fate/substitution/scapegoat';
import { hexNeedle } from './fate/affliction/hexNeedle';
import { borrowedLife } from './fate/substitution/borrowedLife';
import { finalReckoning } from './fate/finisher/finalReckoning';
import { webOfInevitability } from './fate/finisher/webOfInevitability';
import { grandScriptureRelease } from './enlightenment/finisher/grandScriptureRelease';
import { sanctuaryScripture } from './enlightenment/finisher/sanctuaryScripture';
import { hallOfMirrors } from './illusion/finisher/hallOfMirrors';
import { palaceOfFalseBodies } from './illusion/finisher/palaceOfFalseBodies';
import { echoedIntent } from './illusion/resonantPrism/specials/echoedIntent';
import { prismaticHost } from './illusion/facetEchoes/specials/prismaticHost';
import { layeredRefuge } from './illusion/veilFolds/specials/layeredRefuge';
import { wardingStroke } from './enlightenment/shelterScript/wardingStroke';
import { etchingStroke } from './enlightenment/ruptureScript/etchingStroke';
import { shatterScripture } from './enlightenment/ruptureScript/specials/shatterScripture';
import { guidingStroke } from './enlightenment/empowermentScript/guidingStroke';
import { martialEdict } from './enlightenment/empowermentScript/specials/martialEdict';
import { quickeningVerse } from './enlightenment/empowermentScript/specials/quickeningVerse';
import { awakeningInscription } from './enlightenment/shelterScript/specials/awakeningInscription';
import { reflectingTouch } from './illusion/resonantPrism/reflectingTouch';
import { venomBurst } from './monster/venomBurst';
import { lastBreath } from './none/lifesaving/lastBreath';
import { desperateEvasion } from './none/lifesaving/desperateEvasion';
import { fieldDressing } from './none/utility/fieldDressing';
import { battleArts } from './battleArts';
import { solarLance } from './celestial/solarCrown/specials/solarLance';
import { moonMirror } from './celestial/lunarShroud/specials/moonMirror';
import { nightfall } from './celestial/lunarShroud/specials/nightfall';
import { coagulatingMend } from './blood/crimsonBurden/specials/coagulatingMend';
import { bloodforgeMantle } from './blood/crimsonBurden/specials/bloodforgeMantle';
import { fullBloom } from './blossom/bloomSap/specials/fullBloom';
import { seedbed } from './blossom/bloomSap/specials/seedbed';
import { purgingLance } from './blood/vitalReserve/specials/purgingLance';
import { roleSymbols } from '../../battle/renderer';
import { previewBattleUnit } from '../../battle/preview';
import type { BattleArt } from '../../types/battleArt';
import { BattleArtTooltip } from '../../screens/battles/BattleArtTooltip';
import { t } from '../../util/translation';
import { soaringLeap } from './none/utility/soaringLeap';
import { flankingStep } from './none/utility/flankingStep';
import { swordConvergence } from './weapon/edgeDirectives/specials/swordConvergence';

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
});

function tooltip(art: BattleArt, inline = false, stacks?: number) {
  const unit = previewBattleUnit(
    1,
    {
      name: 'disciple',
      image: {},
      realm: 'qiCondensation',
      primarySchool: art.school,
      arts: { martial: advancingPalm },
      stats: { power: 100, maxhp: 1000, maxbarrier: 600, speed: 2 },
    },
    'ally',
    { x: 0, y: 0 },
  );
  if (stacks !== undefined) unit.resources[warCadence.name] = { stacks };
  const main = document.createElement('div');
  const aux = document.createElement('div');
  document.body.append(main, aux);
  const rendered = render(
    <GameTooltipContext.Provider
      value={
        inline
          ? INLINE_TOOLTIP_CONTEXT
          : {
              mainContainer: main,
              auxContainer: aux,
              secondaryContainer: undefined,
            }
      }
    >
      <BattleArtTooltip art={art} unit={unit} />
    </GameTooltipContext.Provider>,
  );
  return { main: inline ? rendered.container : main, aux };
}

describe('battle art tooltip hierarchy', () => {
  it('explains Dodge in an auxiliary tooltip', () => {
    const { main, aux } = tooltip(desperateEvasion);
    expect(main.textContent).toContain('Dodge incoming enemy damage for 1.5s.');
    expect(aux.textContent).toContain('Dodge');
    expect(aux.textContent).toContain(
      'While Dodge is active, each incoming enemy hit that does not bypass Damage Reduction deals no damage.',
    );
    expect(aux.textContent).toContain(
      'True Damage and damage that bypasses Damage Reduction ignore Dodge.',
    );
  });

  it('explains the opening timing of Soaring Leap', () => {
    const { main } = tooltip(soaringLeap);
    expect(main.textContent).toContain('Opening art. Used after approaching a valid target.');
    expect(main.textContent).toContain('Once per battle.');
    expect(main.textContent).toContain('Far range');
  });

  it('shows Flanking Step as repeatable with a 15-second cooldown', () => {
    const { main } = tooltip(flankingStep);
    expect(within(main).getByRole('img', { name: 'Cooldown: 15s' })).toBeTruthy();
    expect(main.textContent).not.toContain('Once per battle.');
    expect(main.textContent).not.toContain('Opening art.');
  });

  it('shows the replacement summon limit for Sword Convergence', () => {
    const { main, aux } = tooltip(swordConvergence);
    expect(main.textContent).toContain('Combine 3');
    expect(main.textContent).toContain('Great Sword');
    expect(main.textContent).toContain('Maximum 2 active.');
    expect(main.textContent + aux.textContent).not.toMatch(/\{[^}]+\}/);
  });
  it('keeps percentage and seconds units inside the styled number spans', () => {
    const amplification = tooltip({
      ...resonantDouble,
      effects: [{ kind: 'amplify', amount: { value: 100, stat: undefined },
        budget: { value: 2, stat: 'power' }, uses: { value: 1, stat: undefined },
        duration: { value: 6, stat: undefined } }],
    });
    const values = Array.from(amplification.main.querySelectorAll('.tooltip-num')).map(node => node.textContent);
    expect(values).toContain('100%');
    expect(values).toContain('6s');
    const curse = tooltip(direOmen);
    const percentages = Array.from(curse.aux.querySelectorAll('.tooltip-num')).map(node => node.textContent);
    expect(percentages.some(value => value?.endsWith('%'))).toBe(true);
    expect(percentages).toContain('3s');
  });

  it('explains the reflection resource link and the slower Martial resource bonus', () => {
    const { aux } = tooltip(prismaticHost);
    expect(aux.textContent).toContain('Every 2 Martial attacks, grant the copied ally 1 Martial resource stack.');
    const focus = tooltip(reflectingTouch);
    expect(focus.aux.textContent).toContain('Every 2 Martial attacks');
    expect(focus.aux.textContent).not.toContain('After a Martial');
  });

  it('describes group evasion separately from resource rebates after Specials', () => {
    const refuge = tooltip(layeredRefuge);
    expect(refuge.main.textContent).toContain('3 random allies');
    expect(refuge.main.textContent).toContain('2 afflictions');
    expect(refuge.main.textContent).toContain('1 hit');
    const echo = tooltip(echoedIntent);
    expect(echo.aux.textContent).toContain('next 2 Specials');
    expect(echo.aux.textContent).toContain('50% of the Martial resource spent');
    expect(Array.from(echo.aux.querySelectorAll('.tooltip-num')).map(node => node.textContent)).toContain('50%');
    expect(echo.main.textContent).not.toContain('Summon');
  });

  it('explains independent Fate curses and keeps percentages inside number styling', () => {
    const brand = tooltip(reckoningBrand);
    expect(brand.aux.textContent).toMatch(/\d+% of the damage taken during the countdown/);
    expect(brand.aux.textContent).toMatch(/up to \d+ extra damage/);
    expect(within(brand.aux).getAllByText(/^\d+%$/)[0].className).toBe('tooltip-num');
    const omen = tooltip(tormentingOmen);
    expect(omen.aux.textContent).toContain('since the previous tick');
    expect(omen.aux.textContent).not.toMatch(/\{[^}]+\}/);
    const dire = tooltip(direOmen);
    expect(dire.aux.textContent).toMatch(/Weakness: \+[\d.]+% per stack/);
    expect(dire.aux.textContent).toMatch(/Vulnerability: \+[\d.]+% per stack/);
    const hex = tooltip(hexNeedle);
    expect(hex.main.textContent).toContain('gain 1 stack of Malice');
    expect(hex.main.textContent).toContain('inflict 1 stack of Misfortune');
    const link = tooltip(scapegoat);
    expect(within(link.main).getByText(/^\d+%$/).className).toBe('tooltip-num');
    expect(link.main.textContent).toContain('enemy with the highest health percentage within Far range');
    expect(within(link.main).getByText('5s').className).toBe('tooltip-num');
  });

  it('explains shared Doom and a fixed total linked echo without exposing authoring equations', () => {
    const reckoning = tooltip(finalReckoning);
    expect(reckoning.aux.textContent).toContain('total direct damage taken by the marked group');
    expect(reckoning.aux.textContent).toContain('extra damage each');
    const web = tooltip(webOfInevitability);
    expect(web.aux.textContent).toContain('split evenly among the other linked enemies');
    expect(web.aux.textContent).toContain('total extra damage per hit');
    expect(web.main.textContent).toContain('Misfortune');
    expect(web.main.textContent).toContain('Dire Misfortune');
    expect(reckoning.aux.textContent + web.aux.textContent).not.toMatch(/recipients|status\.|\{[^}]+\}/);
  });

  it('explains permanent Finisher inscriptions and the two different mirror resource payoffs', () => {
    const scripture = tooltip(grandScriptureRelease);
    expect(scripture.aux.textContent).toContain('After each Special');
    expect(scripture.aux.textContent).toContain('Lasts for the rest of the battle.');
    const sanctuary = tooltip(sanctuaryScripture);
    expect(sanctuary.aux.textContent).toContain('hits taken');
    expect(sanctuary.aux.textContent).toContain('Lasts for the rest of the battle.');
    const hall = tooltip(hallOfMirrors);
    expect(hall.aux.textContent).toContain('Each Martial attack grants the copied ally');
    const palace = tooltip(palaceOfFalseBodies);
    expect(palace.aux.textContent).toContain('Each damaging hit grants the copied ally');
    expect(palace.aux.textContent).toContain('On defeat');
    expect(scripture.aux.textContent + sanctuary.aux.textContent + hall.aux.textContent + palace.aux.textContent).not.toMatch(/\{[^}]+\}|specialsReleased|reflectionOf/);
  });

  it('separates earned Ink from the permanent spell purchased by a Special', () => {
    const martial = tooltip(etchingStroke);
    expect(martial.main.textContent).toContain('Cinnabar Ink');
    expect(martial.aux.textContent).not.toContain('When activated');
    const inscription = tooltip(shatterScripture);
    expect(inscription.main.textContent).toContain('Rupture Inscription');
    expect(inscription.aux.textContent).toContain('Every 4s');
    expect(inscription.aux.textContent).toContain('disruption damage');
    expect(inscription.main.textContent).not.toMatch(/Convert|Activate|consume/i);
  });

  it('explains permanent empowerment and Martial resource generation', () => {
    const empowerment = tooltip(martialEdict);
    expect(empowerment.aux.textContent).toContain('next attack or restoration');
    const percentage = Array.from(empowerment.aux.querySelectorAll('.tooltip-num')).find(element => element.textContent === '60%');
    expect(percentage).toBeDefined();
    expect(empowerment.aux.textContent).toContain('60% per stack');
    const resource = tooltip(quickeningVerse);
    expect(resource.aux.textContent).toContain('Every 3 Martial attacks');
    expect(resource.aux.textContent).toContain('1 additional martial resource stack');
    const healing = tooltip(awakeningInscription);
    expect(healing.aux.textContent).toContain('Every 4s');
    expect(healing.aux.textContent).toContain('health');
  });

  it('separates the attack from allied support and names a shared recipient only once', () => {
    const { main } = tooltip(wardingStroke);
    const lines = Array.from(main.querySelectorAll('p')).map(line => line.textContent);
    expect(lines).toContain('Target: Nearest enemy within Far range.');
    expect(lines).toContain('Deal 28 damage and gain 1 stack of Jade Ink.');
    expect(lines).toContain(
      'Restore 14 barrier to yourself or the ally with the lowest health percentage within Far range.',
    );
    expect(main.textContent?.match(/lowest health/g)).toHaveLength(1);
    expect(main.textContent).not.toMatch(/most injured|including yourself/);
  });

  for (const art of [guidingStroke, reflectingTouch]) {
    it(`${art.name} states its secondary ally selection after its attack`, () => {
      const { main } = tooltip(art);
      const lines = Array.from(main.querySelectorAll('p')).map(line => line.textContent);
      expect(lines).toContain('Target: Nearest enemy within Far range.');
      const ally = lines.find(line => art === reflectingTouch
        ? line?.includes('random') && line.includes('Far') && line.includes('ally')
        : line?.includes('yourself or the ally with the highest Power within Far range'));
      expect(ally).toBeDefined();
      expect(ally).not.toContain('damage');
      expect(main.textContent).not.toContain('whichever');
    });
  }

  it('separates an explicit health threshold from shared healing and cleanse effects', () => {
    const { main } = tooltip({
      ...fullBloom,
      targetting: {
        ...fullBloom.targetting,
        condition: { kind: 'condition', condition: 'target.hp < target.maxhp * 0.7' },
      },
    });
    expect(main.textContent).toContain(
      'Target: Self or ally with the lowest health percentage within Far range, below 70% health.',
    );
    expect(main.textContent).toContain('Restore 175 health and cleanse 2 afflictions.');
  });
  it('keeps Seedbed placement in the target line and its field rules in an auxiliary panel', () => {
    const { main, aux } = tooltip(seedbed);
    expect(main.textContent).toContain(
      'Target: Self or ally with the lowest health percentage within Far range.',
    );
    expect(main.textContent).toContain(
      'Stun all enemies within Close range of the target for 0.63s and create a Healing Field.',
    );
    expect(main.textContent).not.toContain('Every 1s');
    expect(aux.textContent).toContain('Healing Field');
    expect(aux.textContent).toContain('Duration: 4 seconds');
    expect(aux.textContent).toContain(
      'Every 1s, restore 50 health to all friendly units within the field.',
    );
  });
  it('uses the shared targetting block for both Mantle effects without a range header', () => {
    const { main } = tooltip(bloodforgeMantle);
    expect(within(main).queryByRole('img', { name: /^Range:/ })).toBeNull();
    expect(main.textContent).toContain('Target: Random ally within Far range.');
    expect(main.textContent).toContain('Apply Bloodforge Mantle for 9s');
    expect(main.textContent).toContain('and apply 3 stacks of Bloodforged Strength.');
  });
  it('states that a selfOrAlly heal can target the caster', () => {
    const { main } = tooltip(fieldDressing);
    expect(main.textContent).toContain(
      'Target: Self or ally with the lowest health percentage within Far range.',
    );
    expect(main.textContent).toContain('Restore 61 health.');
  });
  it('shows the same complete art and resource details inline as in hover tooltips', () => {
    const hover = tooltip(coagulatingMend);
    const inline = tooltip(coagulatingMend, true);
    expect(inline.main.textContent).toBe(hover.main.textContent + hover.aux.textContent);
    expect(inline.aux.textContent).toBe('');
    expect(within(inline.main).getByRole('img', { name: 'Enhancer' }).getAttribute('src')).toBe(
      roleSymbols.enhancer,
    );
  });
  it('uses the compact technique body and puts stack information in the buff footer', () => {
    const { main, aux } = tooltip(advancingPalm);
    const lines = Array.from(main.querySelectorAll('p')).map((line) => line.textContent);
    expect(lines).toContain('Target: Nearest enemy within Melee range.');
    expect(lines).toContain(
      'Deal 35 damage, restore 10 barrier to yourself, and gain 1 stack of War Cadence.',
    );
    expect(main.textContent).not.toContain('Maximum');
    expect(aux.textContent).toContain('War Cadence');
    const buffLines = Array.from(aux.querySelectorAll('p')).map((line) => line.textContent);
    expect(buffLines).toContain('Action Speed: +2% per stack up to a maximum of 20%');
    expect(aux.querySelector('.tooltip-name')).toBeNull();
    expect(aux.textContent).not.toContain('Does not stack');
    expect(aux.textContent).not.toContain('Expires after');
    expect(within(main).getByText('35').className).toBe('tooltip-num');
    expect(within(main).getByText('War Cadence').className).toBe('tooltip-name');
    expect(within(main).getByText('Martial Art').style.color).toBe('rgb(227, 189, 116)');
    expect(main.querySelector('small, hr')).toBeNull();
    expect(within(main).queryByRole('img', { name: /^Range:/ })).toBeNull();
  });

  it('keeps the per-stack stat description consistent for a held resource bank', () => {
    const { aux } = tooltip(advancingPalm, false, 10);
    const buffLines = Array.from(aux.querySelectorAll('p')).map((line) => line.textContent);
    expect(buffLines).toContain('Action Speed: +2% per stack up to a maximum of 20%');
    expect(aux.textContent).toContain('10 stacks');
  });

  it('spends the caster resource and explains the timed curse separately', () => {
    const { main, aux } = tooltip(tormentingOmen);
    expect(main.textContent).toMatch(/Cost: \d+ stacks of Foreboding/);
    expect(main.textContent).not.toContain('on the target');
    expect(aux.textContent).toContain('Every 1s');
    expect(aux.textContent).toContain('since the previous tick');
  });

  it('explains Health transfer and the fragile allied Martial copy', () => {
    const transfer = tooltip(borrowedLife);
    expect(transfer.main.textContent).toMatch(/Transfer up to \d+ health/);
    expect(transfer.main.textContent).toContain('health percentages match');
    const reflection = tooltip(prismaticHost);
    expect(reflection.aux.textContent).toContain('Shatters after 1 damaging hit.');
    expect(reflection.aux.textContent).toContain("Mirrors the ally's Martial Art at 18% Power.");
  });

  it('shows Finisher effects with shared charging in an auxiliary panel', () => {
    const { main, aux } = tooltip(goldenGuardian);
    expect(main.textContent).toContain('Finisher Qi Cost: 100');
    expect(main.textContent).toContain('Restore 231 barrier');
    expect(main.textContent).toContain('apply Golden Guardian for 6s.');
    expect(aux.textContent).toContain('Damage Reduction: +25%');
    expect(within(main).getByRole('img', { name: 'Cooldown: 45s' })).toBeTruthy();
    expect(within(main).queryByRole('img', { name: /^Range:/ })).toBeNull();
    expect(aux.textContent).toContain('hostile damage');
    expect(aux.textContent).toContain('actual additional allied damage');
    expect(aux.textContent).not.toContain('Maximum 20');
  });

  it('shows periodic status damage rather than only the status name', () => {
    const { aux } = tooltip(venomBurst);
    expect(aux.textContent).toMatch(/Every 1s, deal [\d.]+ corrupt damage\./);
  });

  it('explains the Finisher combo ending and Storm Mantle adding lightning waves', () => {
    const beast = tooltip(goldenBeastDescent);
    expect(beast.main.textContent).toContain('Hit 5 times, 0.16s apart.');
    expect(beast.main.textContent).toContain('After the final hit, deal 200 damage');
    const thunder = tooltip(thunderhead);
    expect(thunder.main.textContent).toContain('Hit 3 times, plus 1 per stack of Storm Mantle, 0.35s apart.');
  });

  it('explains growing Spring Barrier and the Moon Finisher protection without enemy Barrier requirements', () => {
    const spring = tooltip(returningSpring);
    expect(spring.main.textContent).toContain('Excess healing becomes Barrier.');
    expect(spring.aux.textContent).toContain('restore 15 health');
    const moon = tooltip(eclipseDominion);
    expect(moon.aux.textContent).toContain('Weakness: +40%');
    expect(moon.aux.textContent).toContain('Barrier equal to 50% of the damage dealt');
    expect(moon.main.textContent).not.toContain('Drain');
  });

  it('includes timed bonuses to owned fungi and swords in their Finisher details', () => {
    const fungi = tooltip(spreadingHost);
    expect(fungi.aux.textContent).toContain('Grant +20% Damage to your fungi.');
    expect(fungi.aux.textContent).toContain('Grant +20% Healing to your fungi.');
    expect(fungi.aux.textContent).toContain('Grant +10% Damage Reduction to your fungi.');
    expect(fungi.aux.textContent).toContain('immediately use their Martial Art');
    const swords = tooltip(dominionOfSteel);
    expect(swords.aux.textContent).toContain('Grant +147% Action Speed to your swords.');
    expect(swords.aux.textContent).toContain('your swords');
  });

  it('shows Solar Lance damage and burn details without cross-branch resources', () => {
    const { main, aux } = tooltip(solarLance);
    expect(main.textContent).toContain('Solar Lance');
    expect(main.textContent).toContain('140 damage');
    expect(main.textContent).toContain('3 stacks of Sunbrand');
    expect(aux.textContent).toContain('Every 1s, take 2.5 damage per stack.');
    expect(within(main).getByRole('img', { name: 'Striker' }).getAttribute('src')).toBe(roleSymbols.striker);
    expect(aux.textContent).toContain('Solar Crown');
    expect(aux.textContent).not.toContain('Lunar Shroud');
  });

  it('describes Moon Mirror shielding and its repeatable retaliation in separate panels', () => {
    const { main, aux } = tooltip(moonMirror);
    expect(main.textContent).toContain('Target: Self or ally with the lowest health percentage within Far range.');
    expect(main.textContent).toContain('Restore 225 barrier');
    expect(aux.textContent).toContain('Each time your Barrier absorbs a direct hit, deal 50% of the damage absorbed back to the attacker.');
    expect(aux.textContent).toContain('Removed when your Barrier breaks.');
    expect(main.textContent).toContain('4s');
    expect(main.textContent).not.toContain('Drain');
  });

  it('describes Nightfall as a six-second area debuff with its actual Action Speed penalty', () => {
    const { main, aux } = tooltip(nightfall);
    expect(main.textContent).toContain('Inflict Lunar Weight on all enemies within Close range of the target for 6s.');
    expect(aux.textContent).toContain('Action Speed: -28%');
    expect(main.textContent).not.toMatch(/Pull|Stun|damage/);
  });

  it('uses metric and role icons, school colour and slot colour for Coagulating Mend', () => {
    const { main } = tooltip({
      ...coagulatingMend,
      effects: [{ kind: 'heal', amount: { value: 0.9, stat: 'power' } }],
    });
    expect(within(main).queryByRole('img', { name: /^Preparation:/ })).toBeNull();
    expect(within(main).queryByRole('img', { name: /^Cooldown:/ })).toBeNull();
    expect(within(main).queryByRole('img', { name: /^Range:/ })).toBeNull();
    expect(within(main).getByText('90').className).toBe('tooltip-num');
    expect(main.textContent).not.toMatch(/Preparation:|Cooldown:|Range:|Protector|Requires:/);
    expect(main.textContent).toContain('Cost: 6 stacks of Crimson Burden');
    expect(main.textContent).toContain('Restore 90 health.');
    expect(
      within(main)
        .getAllByText('Far')
        .every((label) => label.className === 'tooltip-name'),
    ).toBe(true);
    expect(within(main).getByText('Blood').style.color).toBe('rgb(229, 126, 129)');
    expect(within(main).getByText('Special Art').style.color).toBe('rgb(239, 148, 128)');
    expect(within(main).getByRole('img', { name: 'Enhancer' }).getAttribute('src')).toBe(
      roleSymbols.enhancer,
    );
  });

  it('keeps minimum activation thresholds for variable costs even when the preview cost matches', () => {
    const { main } = tooltip({
      ...purgingLance,
      costs: [
        {
          resource: crimsonBurden.name,
          amount: { value: 1, stat: undefined, scaling: crimsonBurden.name },
        },
      ],
      requirements: [{ resource: crimsonBurden.name, amount: 3 }],
    });
    expect(main.textContent).toContain('Cost: All stacks of Crimson Burden');
    expect(main.textContent).toContain('Requires: At least 3 stacks of Crimson Burden');
  });

  it('keeps requirements above the fixed payment or on another resource holder', () => {
    const stronger = tooltip({
      ...coagulatingMend,
      requirements: [{ resource: vitalReserve.name, amount: 4, target: 'self' }],
    });
    expect(stronger.main.textContent).toContain('Requires: At least 4 stacks of Vital Reserve');
    const otherHolder = tooltip({
      ...coagulatingMend,
      requirements: [{ resource: vitalReserve.name, amount: 3, target: 'ally' }],
    });
    expect(otherHolder.main.textContent).toContain(
      'Requires: At least 3 stacks of Vital Reserve on the target',
    );
  });

  it('shows shared lifesaving activation above its effects', () => {
    const lifesaving = tooltip(lastBreath);
    expect(lifesaving.main.textContent).toContain('Activates below 30% Health.');
    expect(lifesaving.main.textContent).toContain('Once per battle.');
  });

  it('renders every catalogue art without unresolved values or authoring expressions', () => {
    for (const art of battleArts) {
      const { main, aux } = tooltip(art);
      expect(main.textContent, art.name).toContain(t(art.displayName ?? art.name));
      expect(main.textContent + aux.textContent, art.name).not.toMatch(
        /NaN|Infinity|undefined|\{\[|status\.|event\.|ground units|ground units per second|Cone radius|Line length/,
      );
      for (const container of [main, aux])
        for (const number of container.querySelectorAll('.tooltip-num'))
          expect(number.nextSibling?.textContent ?? '', art.name).not.toMatch(/^\s*(?:%|s\b)/);
      cleanup();
      document.body.replaceChildren();
    }
  });
});
