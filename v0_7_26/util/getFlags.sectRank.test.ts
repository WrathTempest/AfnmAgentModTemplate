import { describe, expect, it } from 'vitest';
import { aeiMaName } from '../data/characters/aeiMa/aeiMaFlags';
import { shiaoGianName } from '../data/characters/shiaoGian/shiaoGianFlags';
import { createInitialSectState } from '../store/slices/sectSlice';
import { rootReducer } from '../store';
import { getFlags, selectGameFlagsInput } from './getFlags';

const makeFlags = (speaker: string | undefined): Record<string, number> => {
  const initial = rootReducer(undefined, { type: '@@INIT' });
  const sect = createInitialSectState();
  sect.rank = 'coreDisciple';

  const shiao = sect.authoredMembers.find(
    (member) => member.memberType === 'character' && member.characterName === shiaoGianName,
  );
  if (!shiao || shiao.memberType !== 'character') {
    throw new Error('Missing Shiao Gian sect roster member');
  }
  shiao.rank = 'outerDisciple';

  const gameEvent = {
    ...initial.gameEvent,
    gameEvent: { location: 'test', character: speaker, steps: [] },
    character: speaker,
    multiCharacters: {
      left: [aeiMaName],
      right: [shiaoGianName],
      leftShown: aeiMaName,
      rightShown: shiaoGianName,
    },
  };

  return getFlags(
    selectGameFlagsInput({ ...initial, sect, gameEvent }),
    {},
  );
};

describe('sect rank flags for event speakers', () => {
  it('uses the actual multi-character speaker instead of the displayed side', () => {
    const flags = makeFlags(shiaoGianName);

    expect(flags.currentEventCharacterSectRank).toBe(0);
    expect(flags.currentEventCharacterSectRankAvailable).toBe(1);
    expect(flags.sectRankRelation).toBe(1);
    expect(flags.sectRankAboveSpeaker).toBe(1);
    expect(flags.sectRankBelowSpeaker).toBe(0);
  });

  it('clears relation flags when a multi-character scene has no current speaker', () => {
    const flags = makeFlags(undefined);

    expect(flags.currentEventCharacterSectRank).toBe(-1);
    expect(flags.currentEventCharacterSectRankAvailable).toBe(0);
    expect(flags.sectRankRelation).toBe(-1);
    expect(flags.sectRankAboveSpeaker).toBe(0);
    expect(flags.sectRankBelowSpeaker).toBe(0);
    expect(flags.sectRankEqualSpeaker).toBe(0);
  });
});
