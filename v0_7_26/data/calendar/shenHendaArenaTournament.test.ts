import { describe, expect, it } from 'vitest';

import { shenHendaArenaTournament } from './shenHendaArenaTournament';
import { lingxiGianName } from '../characters/lingxiGian/lingxiGianFlags';
import { tournamentConfig } from '../tournament/configs';

/**
 * Lingxi's post-bout dialogue used to be spliced in whenever the bracket's config
 * listed her, which was always. Now that she is only entered when the game state
 * supports it, dialogue that assumes she was in the draw has to be gated on the same
 * condition, or a player who never met her walks off the sand into a conversation
 * with a stranger about a bout she did not fight.
 *
 * This walks the real calendar event and checks the gate rather than the wording, so
 * it holds however the scene is rewritten.
 */

/** Every step naming Lingxi, paired with the conditions guarding it. */
const lingxiLines = (node: unknown, guards: string[] = [], found: string[][] = []): string[][] => {
  if (Array.isArray(node)) {
    node.forEach((child) => lingxiLines(child, guards, found));
    return found;
  }
  if (!node || typeof node !== 'object') {
    return found;
  }

  const record = node as Record<string, unknown>;
  const nextGuards = typeof record.condition === 'string' ? [...guards, record.condition] : guards;

  if (record.character === lingxiGianName) {
    found.push(nextGuards);
  }
  Object.values(record).forEach((child) => lingxiLines(child, nextGuards, found));

  return found;
};

/** The bout steps of every bracket the card offers, keyed by tournament id. */
const bouts = (node: unknown, found: Record<string, unknown> = {}): Record<string, unknown> => {
  if (Array.isArray(node)) {
    node.forEach((child) => bouts(child, found));
    return found;
  }
  if (!node || typeof node !== 'object') {
    return found;
  }

  const record = node as Record<string, unknown>;
  if (record.kind === 'tournament' && typeof record.tournamentId === 'string') {
    found[record.tournamentId] = record;
  }
  Object.values(record).forEach((child) => bouts(child, found));

  return found;
};

const brackets = bouts(shenHendaArenaTournament.event?.steps);

describe('Shen Henda Open Bracket - Lingxi speaks only where she was entered', () => {
  it.each(Object.keys(brackets))('gates her dialogue in %s on her entry condition', (id) => {
    const config = tournamentConfig(id);
    const entry = config?.participantCharacters?.find((p) => p.character === lingxiGianName);
    const lines = lingxiLines(brackets[id]);

    if (!entry) {
      // A bracket she is not entered into has nothing of hers to play.
      expect(lines).toEqual([]);
      return;
    }

    expect(entry.condition).toBeTruthy();
    expect(lines.length).toBeGreaterThan(0);
    for (const guards of lines) {
      expect(guards).toContain(entry.condition);
    }
  });
});
