import { flag } from './flag';

export const getPartyUpFlag = (character: string): string => {
  return flag(character + 'party');
};
