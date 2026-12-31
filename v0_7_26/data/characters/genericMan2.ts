import * as sharedGenericMan from './generic/genericMan2';
import { Character } from '../../types/character';
import { tr } from '../../util/translation';

export const genericMan2: Character = {
  ...sharedGenericMan.genericMan2,
  gender: 'male',
  name: 'Man',
  displayName: tr('Man', {}, 'character'),
  allegiance: undefined,
  bio: 'A man, powerless and weak, yet trying to put on a brave exterior in the face of the dangers that lurk in the world.',
  condition: '0',
  definitions: [],
};
