import { getBattleTargetRange } from '../../battle/targetting';
import { describe, expect, it } from 'vitest';
import { advancingPalm } from './fist/warCadence/advancingPalm';
import { sacrificialRend } from './blood/vitalReserve/sacrificialRend';
import { bloodforgeMantle } from './blood/crimsonBurden/specials/bloodforgeMantle';
import {
  battlePreviewScope,
  describeBattleEffects,
  describeBattleBuff,
} from '../../battle/describeArt';
import { vitalReserve } from './blood/vitalReserve/vitalReserve';
import { crimsonBurden } from './blood/crimsonBurden/crimsonBurden';
import { bloodforgedStrength } from './blood/sharedBuffs/bloodforgedStrength';
import { previewBattleUnit } from '../../battle/preview';
import type { BattleArt } from '../../types/battleArt';

function description(art: BattleArt): string {
  const unit = previewBattleUnit(
    1,
    {
      name: 'disciple',
      image: {},
      realm: 'qiCondensation',
      primarySchool: art.school,
      arts: { martial: art },
      stats: { power: 100, maxhp: 1000, maxbarrier: 0, speed: 2 },
    },
    'ally',
    { x: 2, y: 2 },
  );
  return describeBattleEffects(art.effects, battlePreviewScope(art, unit), {
    art,
    target: art.targetting.target,
    range: getBattleTargetRange(art.targetting),
  }).join(' ');
}

describe('battle art effect descriptions', () => {
  it('shows Blood passive percentages and benefit caps without engine expressions', () => {
    const values: Record<string, number> = {
      maxhp: 1000,
      power: 100,
      stacks: 1,
    };
    const scope = {
      get: (key: string) => values[key],
      getObject: () => undefined,
    };
    const reserve = describeBattleBuff(vitalReserve, scope)
      .lines.join(' ')
      .replace(/<[^>]*>/g, '');
    const burden = describeBattleBuff(crimsonBurden, scope)
      .lines.join(' ')
      .replace(/<[^>]*>/g, '');
    const strength = describeBattleBuff(bloodforgedStrength, scope)
      .lines.join(' ')
      .replace(/<[^>]*>/g, '');
    expect(reserve).toBe('Every 1s, restore 2.1 health per stack (maximum 25).');
    expect(burden).toContain('nearest wounded Close ally');
    expect(burden).toContain('10%');
    expect(burden).toContain('80%');
    expect(strength).toContain('per stack up to a maximum of 30%');
    expect(reserve + burden + strength).not.toMatch(/event\.|schoolBlood|\{heal\./);
  });
  it('describes both direct Mantle buff grants', () => {
    const text = description(bloodforgeMantle);
    expect(text).toContain('Bloodforge Mantle');
    expect(text).toContain('<num>9s</num>');
    expect(text).toContain('Apply <num>3</num> stacks of <name>Bloodforged Strength</name>');
    expect(text).not.toContain('applied');
  });
  it('explains persistent cadence gains without a cap or inactivity expiry', () => {
    const text = description(advancingPalm);
    expect(text).toContain('Deal <num>35</num> damage');
    expect(text).toContain('and gain <num>1</num> stack of <name>War Cadence</name>.');
    expect(text).not.toContain('Maximum');
    expect(text).not.toContain('Expires');
    expect(text).not.toContain('Target:');
    expect(text).not.toContain('warCadence');
  });

  it('describes max-Health self damage separately from its resource grant', () => {
    const text = description(sacrificialRend);
    expect(text).toContain('Deal <num>67</num> damage');
    expect(text).not.toContain('fewer than');
    expect(text).toContain('lose <num>3%</num> of max health as <name>True Damage</name>');
    expect(text).toContain('gain <num>1</num> stack');
    expect(text).not.toContain('Spend');
  });
});
