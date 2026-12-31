import { describe, expect, it } from 'vitest';
import type { BattleArt, BattleBuff } from '../types/battleArt';
import { describeBattleBuff, describeBattleEffects } from './describeArt';
import { stormMantle } from '../data/battleArts/cloud/sharedBuffs/stormMantle';
import { flag } from '../util/flag';

describe('generated battle healing descriptions', () => {
  it('describes base inflicted stacks, additive scaling and periodic stack loss', () => {
    const slow: BattleBuff = {
      name: 'Synthetic Slow',
      icon: '',
      canStack: true,
      intervalEffects: [{
        interval: 3,
        effects: [{ kind: 'consumeBuff', targetting: 'self', buff: 'self', amount: { value: 1, stat: undefined } }],
      }],
    };
    const scope = { get: (key: string) => key === flag(stormMantle.name) ? 20 : undefined, getObject: () => undefined };
    const lines = describeBattleEffects(
      [{ kind: 'createBuff', buff: slow, amount: { value: 3, stat: undefined, additiveEqn: flag(stormMantle.name) } }],
      scope,
      { target: 'enemy' },
    ).join(' ');
    expect(lines).toContain('Inflict <num>3</num> stacks of <name>Synthetic Slow</name> plus <num>1</num> per stack of <name>Storm Mantle</name>');
    expect(describeBattleBuff(slow, scope).lines).toContain('Every <num>3s</num>, lose <num>1</num> stack.');
  });
  it.each([0, 1, 10])('describes flat stun scaling separately at %i stacks', (stacks) => {
    const lines = describeBattleEffects(
      [{
        kind: 'stun',
        duration: {
          value: 0.6,
          stat: undefined,
          additiveEqn: `0.1 * ${flag(stormMantle.name)}`,
        },
      }],
      { get: (key) => key === stormMantle.name ? stacks : undefined, getObject: () => undefined },
      { target: 'enemy' },
    ).join(' ');
    expect(lines).toContain('Stun the target for <num>0.6s</num>.');
    expect(lines).toContain('Stun duration increases by <num>0.1s</num> per stack');
    expect(lines).not.toContain('%');
  });
  it.each([0, 1, 10])('shows base stun duration with %i held stacks and a separate scaling rule', (stacks) => {
    const lines = describeBattleEffects(
      [
        {
          kind: 'createBuff',
          targetting: 'self',
          buff: stormMantle,
          amount: { value: 1, stat: undefined },
        },
        {
          kind: 'stun',
          duration: {
            value: 0.6,
            stat: undefined,
            customScaling: { multiplier: 0.05, scaling: stormMantle.name },
          },
        },
      ],
      {
        get: (key) => key === stormMantle.name ? stacks : undefined,
        getObject: () => undefined,
      },
      {
        targetInHeader: true,
        targetting: { target: 'enemy', range: 'far', count: 1 },
      },
    ).join(' ');
    expect(lines).toContain('stun the target for <num>0.6s</num>.');
    expect(lines).toContain('Stun duration increases by <num>5%</num> per stack');
  });
  it('groups area damage, inflicted stacks and stun without repeating the area', () => {
    const mantle: BattleBuff = { name: 'Synthetic Mantle', icon: '', canStack: true };
    const frostbite: BattleBuff = { name: 'Synthetic Frostbite', icon: '', canStack: true };
    const art: BattleArt = {
      name: 'Synthetic Freeze',
      icon: '',
      type: 'special',
      school: 'cloud',
      role: 'controller',
      castTime: 0.5,
      cooldown: 0,
      targetting: {
        target: 'enemy',
        range: 'far',
        count: 1,
        named: {
          area: { target: 'enemy', type: 'circle', center: 'target', range: 'close' },
        },
      },
      effects: [
        {
          kind: 'createBuff',
          targetting: 'self',
          buff: mantle,
          amount: { value: 1, stat: undefined },
        },
        { kind: 'damage', targetting: 'area', amount: { value: 200, stat: undefined } },
        {
          kind: 'createBuff',
          targetting: 'area',
          buff: frostbite,
          amount: { value: 6, stat: undefined },
        },
        {
          kind: 'stun',
          targetting: 'area',
          duration: { value: 2, stat: undefined },
        },
      ],
    };
    expect(
      describeBattleEffects(
        art.effects,
        { get: () => undefined, getObject: () => undefined },
        {
          targetInHeader: true,
          art,
        },
      ),
    ).toEqual([
      'Gain <num>1</num> stack of <name>Synthetic Mantle</name>.',
      'Deal <num>200</num> damage to all enemies within <name>Close</name> range of the target, inflict <num>6</num> stacks of <name>Synthetic Frostbite</name>, and stun them for <num>2s</num>.',
    ]);
  });
  it('states a shared heal and cleanse target once', () => {
    expect(
      describeBattleEffects(
        [
          { kind: 'heal', amount: { value: 200, stat: undefined } },
          { kind: 'cleanse', amount: { value: 2, stat: undefined } },
        ],
        { get: () => undefined, getObject: () => undefined },
        {
          targetting: { target: 'selfOrAlly', range: 'far', count: 1 },
        },
      ),
    ).toEqual([
      'Restore <num>200</num> health to yourself or a <name>Far</name> ally and cleanse <num>2</num> [[2 | 1 : affliction | afflictions]].',
    ]);
  });
  it('separates allied healing with its own selection from damage and resource gain', () => {
    const sap: BattleBuff = { name: 'Synthetic Sap', icon: '', canStack: true };
    expect(
      describeBattleEffects(
        [
          { kind: 'damage', amount: { value: 28, stat: undefined } },
          {
            kind: 'createBuff',
            targetting: 'self',
            buff: sap,
            amount: { value: 1, stat: undefined },
          },
          { kind: 'heal', targetting: 'friends', amount: { value: 10, stat: undefined } },
        ],
        { get: () => undefined, getObject: () => undefined },
        {
          targetting: {
            target: 'enemy',
            range: 'far',
            count: 1,
            named: {
              friends: {
                target: 'selfOrAlly',
                range: 'far',
                count: 1,
                selection: { lowest: 'healthPercent' },
              },
            },
          },
          targetInHeader: true,
        },
      ),
    ).toEqual([
      'Deal <num>28</num> damage and gain <num>1</num> stack of <name>Synthetic Sap</name>.',
      'Restore <num>10</num> health to yourself or the ally with the lowest health percentage within <name>Far</name> range.',
    ]);
  });
  it('describes field healing using its own occupants instead of its placement targets', () => {
    const lines = describeBattleEffects(
      [
        {
          kind: 'field',
          targetting: { target: 'selfOrAlly', type: 'circle', range: 'close' },
          duration: { value: 4, stat: undefined },
          interval: 1,
          maxActive: 1,
          effects: [{ kind: 'heal', amount: { value: 0.4, stat: 'power' } }],
        },
      ],
      {
        get: (key) => (key === 'power' ? 100 : undefined),
        getObject: () => undefined,
      },
      {
        targetting: { target: 'enemy', range: 'far', count: 1 },
      },
    );
    expect(lines.join(' ')).toContain(
      'Restore <num>40</num> health to all friendly units within the field.',
    );
    expect(lines.join(' ')).not.toContain('around the source');
  });
  it('identifies the destination of a field pull', () => {
    expect(
      describeBattleEffects(
        [
          {
            kind: 'move',
            mode: 'pull',
            field: 'Synthetic Vortex',
            amount: { value: 2, stat: undefined },
          },
        ],
        { get: () => undefined, getObject: () => undefined },
      ),
    ).toEqual(['Pull targets toward the center of your <name>Synthetic Vortex</name> field.']);
  });
  it.each([
    { target: 'enemy' as const, amount: 1, expected: 'Remove <num>1</num> beneficial buff [[1 | 1 : stack | stacks]].' },
    { target: 'enemy' as const, amount: 2, expected: 'Remove <num>2</num> beneficial buff [[2 | 1 : stack | stacks]].' },
    { target: 'ally' as const, amount: 1, expected: 'Cleanse <num>1</num> [[1 | 1 : affliction | afflictions]].' },
    { target: 'ally' as const, amount: 2, expected: 'Cleanse <num>2</num> [[2 | 1 : affliction | afflictions]].' },
  ])('describes cleansing $amount $target buffs with the correct allegiance', ({ target, amount, expected }) => {
    expect(
      describeBattleEffects(
        [{ kind: 'cleanse', amount: { value: amount, stat: undefined } }],
        { get: () => undefined, getObject: () => undefined },
        { target },
      ),
    ).toEqual([expected]);
  });

  it('describes action speed as a percentage bonus', () => {
    const haste: BattleBuff = {
      name: 'Synthetic Haste',
      icon: '',
      canStack: false,
      stats: { actionSpeed: { value: 20, stat: undefined } },
    };
    const detail = describeBattleBuff(haste, {
      get: () => undefined,
      getObject: () => undefined,
    });
    expect(detail.lines.join(' ').replace(/<[^>]*>/g, '')).toBe('Action Speed: +20%');
  });
  it('describes aura targeting on the createBuff effect and stats on the recipient buff', () => {
    const blessing: BattleBuff = {
      name: 'Synthetic Aura Blessing',
      icon: '',
      canStack: false,
      duration: { value: 1.1, stat: undefined },
      stats: {
        damageBoost: { value: 2, stat: undefined, scaling: 'stacks' },
      },
    };
    const aura: BattleBuff = {
      name: 'Synthetic Aura',
      icon: '',
      canStack: true,
      targetting: {
        target: 'self',
        named: {
          summons: {
            target: 'owned',
            type: 'circle',
            center: 'self',
            range: 'close',
          },
        },
      },
      intervalEffects: [
        {
          interval: 1,
          effects: [
            {
              kind: 'createBuff',
              buff: blessing,
              targetting: 'summons',
              amount: { value: 1, stat: undefined },
            },
          ],
        },
      ],
    };
    const detail = describeBattleBuff(aura, {
      get: (key) => (key === aura.name ? 3 : undefined),
      getObject: () => undefined,
    });
    const description = detail.lines.join(' ').replace(/<[^>]*>/g, '');
    expect(description).toContain('all summons within Close range');
    expect(description).toContain('+2% per stack');
  });
  it.each([1000, 500000])(
    'generates a periodic percentage heal and its cap at %i max Health',
    (maxhp) => {
      const recovery: BattleBuff = {
        canStack: true,
        name: 'Synthetic Recovery',
        icon: '',
        school: 'none',
        targetting: { target: 'self' },
        intervalEffects: [
          {
            interval: 2,
            effects: [
              {
                kind: 'heal',
                amount: {
                  value: 0.005,
                  stat: 'maxhp',
                  scaling: 'stacks',
                  max: { value: 0.03, stat: 'maxhp' },
                },
              },
            ],
          },
        ],
      };
      const values: Record<string, number> = { maxhp, [recovery.name]: 40 };
      const lines = describeBattleBuff(recovery, {
        get: (key) => values[key],
        getObject: () => undefined,
      })
        .lines.join(' ')
        .replace(/<[^>]*>/g, '');
      expect(lines).toBe('Every 2s, restore 0.5% of max health per stack (maximum 3%).');
      expect(recovery.tooltip).toBeUndefined();
    },
  );
});
