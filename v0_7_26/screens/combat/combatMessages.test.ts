import { afterEach, describe, expect, it } from 'vitest';
import type { CombatMessage } from '../../types/entity';
import { formatNumber, setUseScientificNotation } from '../../util/formatNumber';
import { setGlobalLanguage, t } from '../../util/translation';
import { appendCombatMessage, type FloatingCombatMessage } from './combatMessages';

const damage = (id: number, amount: number): CombatMessage => ({
  id,
  text: `-${formatNumber(amount)}`,
  bindPoint: 'hp',
  resource: 'hp',
  amount: -amount,
  color: '#b52a1b',
  lifetime: 1000,
});

afterEach(() => {
  setGlobalLanguage('en');
  setUseScientificNotation(false);
});

describe('floating combat number aggregation', () => {
  it('updates one number with consecutive hits and refreshes its animation and lifetime', () => {
    const first = damage(1, 100);
    const second = { ...damage(2, 250), position: { x: 200, y: 100 } };
    const messages: FloatingCombatMessage[] = [];
    appendCombatMessage(messages, first, 'enemy:1', 0);
    const original = messages[0];
    original.elapsed = 200;
    appendCombatMessage(messages, second, 'enemy:1', 200);

    expect(messages).toHaveLength(1);
    expect(messages[0]).toMatchObject({
      id: 2,
      amount: -350,
      elapsed: 0,
      receivedAt: 200,
      position: second.position,
    });
    expect(t(messages[0].text)).toBe('-350');
    expect(original.amount).toBe(-100);
    expect(first.amount).toBe(-100);
    expect(second.amount).toBe(-250);
  });

  it('keeps adding while hits stay close together, then starts a new number after a pause', () => {
    const messages: FloatingCombatMessage[] = [];
    appendCombatMessage(messages, damage(1, 100), 'enemy:1', 0);
    appendCombatMessage(messages, damage(2, 100), 'enemy:1', 250);
    appendCombatMessage(messages, damage(3, 100), 'enemy:1', 500);
    appendCombatMessage(messages, damage(4, 100), 'enemy:1', 751);

    expect(messages.map((message) => message.amount)).toEqual([-300, -100]);
  });

  it('keeps fighters and successive opponents separate', () => {
    const messages: FloatingCombatMessage[] = [];
    appendCombatMessage(messages, damage(1, 100), 'player', 0);
    appendCombatMessage(messages, damage(2, 200), 'enemy:1', 0);
    appendCombatMessage(messages, damage(3, 300), 'enemy:2', 0);
    appendCombatMessage(messages, damage(4, 400), 'enemy:2:phase:1', 0);
    appendCombatMessage(messages, damage(5, 50), 'enemy:1', 100);

    expect(messages.map((message) => message.amount)).toEqual([-100, -250, -300, -400]);
  });

  it('separates resources and gains from losses, combining each matching total', () => {
    const messages: FloatingCombatMessage[] = [];
    const channels: CombatMessage[] = [
      damage(1, 100),
      { ...damage(2, 100), amount: 100 },
      { ...damage(3, 100), resource: 'barrier' },
      { ...damage(4, 100), resource: 'barrier', amount: 100 },
      { ...damage(5, 100), resource: 'temphp' },
      { ...damage(6, 100), resource: 'temphp', amount: 100 },
    ];
    for (const message of channels) appendCombatMessage(messages, message, 'player', 0);
    for (const message of channels) {
      appendCombatMessage(messages, { ...message, id: message.id + 10 }, 'player', 100);
    }

    expect(messages.map((message) => t(message.text))).toEqual([
      '-200',
      '+200',
      '-200',
      '+200',
      '-200 (temp)',
      '+200 (temp)',
    ]);
  });

  it('preserves the strongest critical marker when normal and critical hits combine', () => {
    const messages: FloatingCombatMessage[] = [];
    appendCombatMessage(messages, { ...damage(1, 100), critCount: 2 }, 'enemy', 0);
    appendCombatMessage(messages, { ...damage(2, 200), critCount: 1 }, 'enemy', 100);
    appendCombatMessage(messages, damage(3, 50), 'enemy', 200);

    expect(messages[0].critCount).toBe(2);
    expect(t(messages[0].text)).toBe('-350!!');
  });

  it.each(['de', 'ja', 'en'])('adds raw values before formatting in %s', (language) => {
    setGlobalLanguage(language);
    setUseScientificNotation(true);
    const messages: FloatingCombatMessage[] = [];
    appendCombatMessage(messages, damage(1, 1234567), 'enemy', 0);
    appendCombatMessage(messages, damage(2, 2345678), 'enemy', 100);

    expect(messages[0].amount).toBe(-3580245);
    expect(t(messages[0].text)).toBe(`-${formatNumber(3580245)}`);
  });

  it('leaves expired numbers, non-resource text, and messages without raw values separate', () => {
    const messages: FloatingCombatMessage[] = [];
    appendCombatMessage(messages, damage(1, 100), 'enemy', 0);
    messages[0].elapsed = 1000;
    appendCombatMessage(messages, damage(2, 200), 'enemy', 100);
    appendCombatMessage(messages, { ...damage(3, 300), amount: undefined }, 'enemy', 100);
    appendCombatMessage(messages, { ...damage(4, 400), bindPoint: 'buff' }, 'enemy', 100);

    expect(messages).toHaveLength(4);
    expect(messages.map((message) => message.amount)).toEqual([-100, -200, undefined, -400]);
  });
});
