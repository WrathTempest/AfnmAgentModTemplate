import type { BattleArt } from '../../../types/battleArt';
import { etchingStroke } from './ruptureScript/etchingStroke';
import { wardingStroke } from './shelterScript/wardingStroke';
import { shatterScripture } from './ruptureScript/specials/shatterScripture';
import { executionPassage } from './ruptureScript/specials/executionPassage';
import { releaseSanctuary } from './shelterScript/specials/releaseSanctuary';
import { awakeningInscription } from './shelterScript/specials/awakeningInscription';
import { guidingStroke } from './empowermentScript/guidingStroke';
import { martialEdict } from './empowermentScript/specials/martialEdict';
import { quickeningVerse } from './empowermentScript/specials/quickeningVerse';
import { grandScriptureRelease } from './finisher/grandScriptureRelease';
import { sanctuaryScripture } from './finisher/sanctuaryScripture';

export const enlightenmentArts: BattleArt[] = [
  etchingStroke,
  wardingStroke,
  shatterScripture,
  executionPassage,
  releaseSanctuary,
  awakeningInscription,
  guidingStroke,
  martialEdict,
  quickeningVerse,
  grandScriptureRelease,
  sanctuaryScripture,
];
