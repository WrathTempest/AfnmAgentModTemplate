import { describe, expect, it } from 'vitest';
import type { BattleArt } from '../../types/battleArt';
import { previewBattleUnit } from '../../battle/preview';
import { battleArtState, type InspectedBattleUnit } from './battleArtState';
const art: BattleArt = {
  name: 'test',
  icon: '',
  type: 'special',
  school: 'fist',
  role: 'striker',
  targetting: {
    target: 'enemy',
    range: 'close',
    count: 1,
    selection: 'closest',
  },
  castTime: 4,
  cooldown: 10,
  effects: [],
};
const unit = (): InspectedBattleUnit =>
  previewBattleUnit(
    1,
    {
      name: 'test',
      image: {},
      realm: 'qiCondensation',
      primarySchool: 'fist',
      arts: {
        martial: { ...art, type: 'martial', name: 'martial' },
        special: art,
      },
    },
    'ally',
    { x: 0, y: 0 },
  );
describe('battle art display state', () => {
  it('uses the actual cast interval while cooldown runs from cast start', () => {
    const actor = unit();
    actor.cooldowns[art.name] = 20;
    actor.cast = {
      starts: 10,
      ends: 12,
      context: {
        art,
        caster: 1,
        origin: 1,
        target: 2,
        release: 1,
        random: 0,
        consumed: 0,
        values: {},
        event: {},
        excludedCharge: [],
        visited: [],
      },
    };
    expect(battleArtState(art, actor, 11)).toMatchObject({
      casting: true,
      castProgress: 0.5,
      castRemaining: 1,
      cooldownRemaining: 9,
      cooldownProgress: 0.9,
    });
    expect(battleArtState(art, actor, 12)).toMatchObject({
      casting: false,
      castProgress: 1,
      cooldownRemaining: 8,
    });
    expect(
      battleArtState(actor.definition.arts.martial, actor, 11).casting,
    ).toBe(false);
  });
  it('clamps expired cooldowns and shows readiness after their deadline', () => {
    const actor = unit();
    actor.cooldowns[art.name] = 4;
    expect(battleArtState(art, actor, 10)).toMatchObject({
      cooldownRemaining: 0,
      cooldownProgress: 0,
      casting: false,
    });
  });
  it('distinguishes charging, casting and spent once-per-battle arts', () => {
    const actor = unit();
    const finisher: BattleArt = {
      ...art,
      type: 'finisher',
      finisher: { requiredQi: 100 },
    };
    expect(battleArtState(finisher, actor, 0).charging).toBe(true);
    actor.finisherQi = 100;
    expect(battleArtState(finisher, actor, 0).charging).toBe(false);
    actor.lifesavingUsed = true;
    expect(battleArtState({ ...art, type: 'lifesaving' }, actor, 0).spent).toBe(
      true,
    );
    actor.used = [art.name];
    expect(
      battleArtState({ ...art, oncePerBattle: true }, actor, 0).spent,
    ).toBe(true);
  });
});
