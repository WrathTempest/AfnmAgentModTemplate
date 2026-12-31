import Prando from 'prando';
import { describe, expect, it } from 'vitest';
import { createInitialSectState } from '../../../store/slices/sectSlice';
import type { SectState } from '../../../types/sect';
import { GENERATED_SECT_CHARACTER_PREFIX } from '../../../util/sectWorldCharacters';
import { yunHaotian } from '../../characters/heavenlySword/yunHaotian';
import { auctionCharactersByRealm, resolveSectAuctionCharacters } from './characters';

const cloneSectState = (): SectState => structuredClone(createInitialSectState());

describe('Nine Mountains auction attendees', () => {
  it('uses Yun Haotian’s character artwork in Life Flourishing auctions', () => {
    const attendee = auctionCharactersByRealm.lifeFlourishing?.find(
      (character) => character.name === 'yunHaotian',
    );

    expect(attendee?.image).toBe(yunHaotian.image);
  });

  it('contains no generic Nine Mountains rank actors in the static auction pools', () => {
    const staticNineMountains = Object.values(auctionCharactersByRealm)
      .flatMap((characters) => characters ?? [])
      .filter((character) => character.allegiance === 'Nine Mountains');

    expect(staticNineMountains.some((character) => character.name === 'Outer Disciple')).toBe(false);
    expect(staticNineMountains.some((character) => character.name === 'Inner Disciple')).toBe(false);
    expect(staticNineMountains.some((character) => character.name === 'Elder Disciple')).toBe(false);
  });

  it('fills qi-condensation auction slots with two distinct actual outer disciples', () => {
    const sect = cloneSectState();
    const attendees = resolveSectAuctionCharacters(
      'qiCondensation',
      sect,
      new Prando('auction-test'),
    );

    expect(attendees).toHaveLength(2);
    expect(new Set(attendees.map((attendee) => attendee.sectDiscipleId)).size).toBe(2);
    for (const attendee of attendees) {
      const disciple = sect.disciples.find((entry) => entry.id === attendee.sectDiscipleId);
      expect(disciple?.rank).toBe('outerDisciple');
      expect(attendee.name.startsWith(GENERATED_SECT_CHARACTER_PREFIX)).toBe(true);
      expect(attendee.displayName).toBe(`${disciple?.surname} ${disciple?.forename}`);
    }
  });

  it('uses an actual core disciple for pillar-creation auctions', () => {
    const sect = cloneSectState();
    const attendees = resolveSectAuctionCharacters(
      'pillarCreation',
      sect,
      new Prando('auction-test'),
    );

    expect(attendees).toHaveLength(1);
    const disciple = sect.disciples.find((entry) => entry.id === attendees[0].sectDiscipleId);
    expect(disciple?.rank).toBe('coreDisciple');
    expect(attendees[0].displayName).toBe(`${disciple?.surname} ${disciple?.forename}`);
  });
});
