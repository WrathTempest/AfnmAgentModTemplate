import type { TranslatableString } from '../types/translatable';
import { tr, trTag } from '../util/translation';

const buffMessages = new Map<string, TranslatableString>();
const sharedMessages = new WeakSet<object>();

/** Immutable so all executions of a buff can share their message with replay history. */
export function executingBuffMessage(name: string): TranslatableString {
  const existing = buffMessages.get(name);
  if (existing) return existing;
  const tagged = trTag('itm', name);
  Object.freeze(tagged.variables);
  const message = tr('Executing Buff: {name}', { name: Object.freeze(tagged) });
  Object.freeze(message.variables);
  Object.freeze(message);
  if (buffMessages.size >= 1024) buffMessages.clear();
  buffMessages.set(name, message);
  sharedMessages.add(message);
  return message;
}

export function isSharedCombatMessage(message: object): boolean {
  return sharedMessages.has(message);
}
