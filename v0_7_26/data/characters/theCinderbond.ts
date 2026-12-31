import { Character } from '../../types/character';

// Art prompt: 1woman, solo female character, only one person, adult xianxia phoenix-bonded cultivator, full body, natural adult proportions, athletic build, warm fair skin, waist-length flame-orange hair held by a feather-shaped gold hairpin, bright amber eyes, fierce assured expression, balanced idle stance with arms relaxed, layered ivory, charcoal, and burnished-gold combat robes, ember-red sash, feathered shoulder plates, pale split skirt, gold boots, a red-and-gold phoenix perched calmly behind one shoulder, no attack effects
import image from '../../assets/npc/TheCinderbond.png';
import theCinderbondSadPose from '../../assets/npc/TheCinderbond-sad.png';
import theCinderbondWorriedPose from '../../assets/npc/TheCinderbond-worried.png';
import portraitAsset from '../../assets/npc/TheCinderbondPortrait.png';

export const theCinderbondName = 'The Cinderbond';
export const theCinderbond: Character = {
  gender: 'female',
  name: theCinderbondName,
  allegiance: 'Nine Mountains',
  bio: "An ancient cultivator from the Nine Mountain Sect's first generations. She walked Ying Meihua's beast-power tradition further than anyone else, bonding to a single Bifang Crane as a paired soul-circuit. Her name was lost long before the player's era.",
  condition: '0',
  definitions: [],
  portrait: portraitAsset,
  image,
  poses: {
    sad: theCinderbondSadPose,
    worried: theCinderbondWorriedPose,
  },
};
