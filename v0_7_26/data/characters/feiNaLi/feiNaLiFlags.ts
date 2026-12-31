import { flag } from '../../../util/flag';

export const feiNaLiName = 'Fei Na Li';

// Set by the meeting event on Second Mountain. Gates the whole character: while 0
// she does not exist in the world, once 1 she begins to wander.
export const feiNaLiUnlocked = 'feiNaLiUnlocked';

// Stamped with the current month at the meeting. Her own cultivation realm grows
// from this point, so her definitions advance on time elapsed since meeting rather
// than on the player's realm (the player is already Life Flourishing by now).
export const feiNaLiMetMonth = 'feiNaLiMetMonth';

const prefix = flag(feiNaLiName) + '_';

// Set at the end of the relationship progression events. Used to gate talk variants.
export const feiNaLiFriendsFlag = prefix + flag('Friends');
export const feiNaLiCloseFriendsFlag = prefix + flag('Close Friends');

// Close Friends is relationship index 2 (Acquaintance 0, Friends 1, Close Friends 2).
export const feiNaLiCloseCondition = `${prefix}relationshipIndex >= 2`;

// Her unique service: Heart Fibers spent and a once-per-year cooldown. The total-star
// cap is not fixed here; it scales with her own realm (3 per tier) in the interaction.
export const feiNaLiPotentialCost = 33;
export const feiNaLiPotentialCooldown = 12;

// Running total of quality stars she has studied by breaking down gear (her "Study a
// Garment" service). Her crafting power is 30% of this, floored, so it starts at 0 and
// grows as the player feeds her quality pieces.
export const feiNaLiStarsStudied = 'feiNaLiStarsStudied';

// Realm-tier gating for her companion definitions (Core Formation through Pillar
// Creation Late). She advances on months elapsed since the meeting. findLast picks
// the last matching def, so the base is always true and each higher tier needs more
// time to have passed.
const monthsSinceMet = `${feiNaLiMetMonth} > 0 && (month - ${feiNaLiMetMonth})`;
export const feiNaLiCFEarly = '1';
export const feiNaLiCFMid = `${monthsSinceMet} > 6`;
export const feiNaLiCFLate = `${monthsSinceMet} > 12`;
export const feiNaLiPCEarly = `${monthsSinceMet} > 24`;
export const feiNaLiPCMid = `${monthsSinceMet} > 36`;
export const feiNaLiPCLate = `${monthsSinceMet} > 48`;
