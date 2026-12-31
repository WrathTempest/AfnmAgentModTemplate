import type { CombatMessage } from '../../types/entity';
import { formatCritIndicator } from '../../combat/utils';
import { formatNumber } from '../../util/formatNumber';
import { tr } from '../../util/translation';

const COMBINE_WINDOW_MS = 250;

export interface FloatingCombatMessage extends CombatMessage {
  target?: string;
  receivedAt?: number;
}

/** Combines display numbers only. Individual combat effects and logs stay separate. */
export function appendCombatMessage(
  messages: FloatingCombatMessage[],
  message: CombatMessage,
  target: string,
  now: number,
): void {
  if (
    message.bindPoint !== 'hp' ||
    !message.resource ||
    message.resource === 'toxicity' ||
    message.amount === undefined ||
    !Number.isFinite(message.amount)
  ) {
    messages.push(message);
    return;
  }

  const amount = message.amount;
  const index = messages.findLastIndex(
    (previous) =>
      previous.target === target &&
      previous.bindPoint === message.bindPoint &&
      previous.resource === message.resource &&
      previous.amount !== undefined &&
      Number.isFinite(previous.amount) &&
      Math.sign(previous.amount) === Math.sign(amount) &&
      previous.receivedAt !== undefined &&
      now >= previous.receivedAt &&
      now - previous.receivedAt <= COMBINE_WINDOW_MS &&
      (previous.elapsed ?? 0) < previous.lifetime,
  );
  const previous = messages[index];
  if (!previous || previous.amount === undefined) {
    messages.push({ ...message, target, receivedAt: now });
    return;
  }

  const combinedAmount = previous.amount + amount;
  const critCount = Math.max(previous.critCount ?? 0, message.critCount ?? 0);
  const formatted = formatNumber(Math.abs(combinedAmount));
  const critical = formatCritIndicator(critCount);
  const text =
    combinedAmount < 0
      ? message.resource === 'temphp'
        ? tr('-{amount} (temp)', { amount: formatted })
        : tr('-{damage}{critCount}', { damage: formatted, critCount: critical })
      : tr(
          message.resource === 'temphp'
            ? '+{amount}{conditional_value} (temp)'
            : '+{amount}{conditional_value}',
          { amount: formatted, conditional_value: critical },
        );

  // Use the latest message's ID to restart its CSS animation and visible lifetime.
  messages[index] = {
    ...message,
    text,
    amount: combinedAmount,
    critCount,
    target,
    receivedAt: now,
    elapsed: 0,
  };
}
