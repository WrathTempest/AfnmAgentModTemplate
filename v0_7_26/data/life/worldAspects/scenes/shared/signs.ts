import type { WorldSceneParticipant } from '../../../../../types/worldScene';

type Sign = (participant: WorldSceneParticipant) => boolean;

export const blade: Sign = ({ tags }) => tags.has('blade') && !tags.has('broken');
export const broken: Sign = ({ tags }) => tags.has('broken');
export const ward: Sign = ({ tags, item }) =>
  tags.has('ward') || item === 'seal' || item === 'knot';
export const curse: Sign = ({ tags }) => tags.has('cursed');
export const medicine: Sign = ({ tags, item }) =>
  tags.has('medicine') || item === 'remedy' || item === 'herb' || item === 'pill' || item === 'dew';
export const beast: Sign = ({ tags, item }) => tags.has('pet') || item === 'egg';
export const mastery: Sign = ({ tags }) => tags.has('advanced') || tags.has('crowned');
export const beloved: Sign = ({ tags }) => tags.has('beloved');
export const friend: Sign = ({ tags }) => tags.has('friend') || tags.has('bond');
export const rival: Sign = ({ tags }) => tags.has('foe') || tags.has('opponent');
export const grief: Sign = ({ tags }) => tags.has('mourning');
export const debt: Sign = ({ tags }) => tags.has('debt');
export const parcel: Sign = ({ tags }) => tags.has('courier') && !tags.has('lostCargo');
export const ore: Sign = ({ item }) => item === 'ruby' || item === 'jade';
export const manual: Sign = ({ item }) => item === 'book' || item === 'scroll' || item === 'tally';
export const pearl: Sign = ({ item }) => item === 'pearl';

export const available: Sign = ({ tags }) =>
  !tags.has('working') && !tags.has('meeting') && !tags.has('escort');
export const noPet: Sign = ({ tags }) => !tags.has('pet');
export const tracking: Sign = ({ tags }) => tags.has('grownPet') && tags.has('beast-tracking');
