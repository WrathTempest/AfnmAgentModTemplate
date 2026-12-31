import { IntimateTrait } from '../../types/dualCultivation';

export const lovesRough: IntimateTrait = {
  name: 'Loves Rough',
  description: 'A lover of the more... intense side of intimacy.',
  stats: {},
  typeMultiplier: {
    rough: 0.5,
  },
};

export const lovesTender: IntimateTrait = {
  name: 'Loves Tender',
  description: 'Wants to be lathered in affection and care.',
  stats: {},
  typeMultiplier: {
    tender: 0.5,
  },
};

export const lovesPassionate: IntimateTrait = {
  name: 'Loves Passionate',
  description: 'Passionate and fiery, wants to be swept off their feet.',
  stats: {},
  typeMultiplier: {
    passionate: 0.5,
  },
};

export const aggressiveLover: IntimateTrait = {
  name: 'Aggressive Lover',
  description: 'Easily bored by the more tender side of intimacy.',
  stats: {},
  typeMultiplier: {
    tender: -0.5,
    passionate: -0.5,
  },
};

export const hardToPlease: IntimateTrait = {
  name: 'Hard to Please',
  description: 'Has high standards and is difficult to satisfy.',
  stats: {
    satisfaction: 75,
  },
  typeMultiplier: {},
};

export const hairTrigger: IntimateTrait = {
  name: 'Hair Trigger',
  description: 'Quick to finish, but also quick to recover.',
  stats: {
    satisfaction: -25,
  },
  typeMultiplier: {},
};

export const energetic: IntimateTrait = {
  name: 'Energetic',
  description: 'Has a lot of energy to burn.',
  stats: {
    energy: 30,
  },
  typeMultiplier: {},
};

export const lowStamina: IntimateTrait = {
  name: 'Low Stamina',
  description: 'Their stamina quickly runs out.',
  stats: {
    energy: -25,
  },
  typeMultiplier: {},
};

export const painTolerant: IntimateTrait = {
  name: 'Pain Tolerant',
  description: 'Can handle a bit of roughness.',
  stats: {
    painThreshold: 3,
  },
  typeMultiplier: {},
};

export const sensitive: IntimateTrait = {
  name: 'Sensitive',
  description: 'Has a low pain threshold.',
  stats: {
    painThreshold: -2,
  },
  typeMultiplier: {},
};

export const imperious: IntimateTrait = {
  name: 'Imperious',
  description: 'Demands passionate devotion. Disdains tenderness.',
  stats: {
    satisfaction: 50,
    energy: 30,
  },
  typeMultiplier: {
    passionate: 0.75,
    tender: -0.5,
  },
};

export const untested: IntimateTrait = {
  name: 'Untested',
  description: 'Has never yielded to anyone. Responds fast when pushed, but overwhelms easily.',
  stats: {
    satisfaction: -25,
    painThreshold: -2,
    energy: 30,
  },
  typeMultiplier: {
    rough: 0.5,
    tender: 0.25,
  },
};

export const intimateTraits: IntimateTrait[] = [
  lovesRough,
  lovesTender,
  lovesPassionate,
  hardToPlease,
  hairTrigger,
  energetic,
  painTolerant,
  sensitive,
  aggressiveLover,
  lowStamina,
  imperious,
  untested,
];
