import type { Background } from '../types/background';

export const troubadourBackground: Background = {
  name: 'Troubadour',
  description:
    'You grew up with a travelling troupe, carrying instruments between villages and passing the collection bowl after each performance. When the lead singer fell ill, you took their place. Years of projecting your voice across crowded courtyards taught you how to hold an audience, flatter a patron, and earn a meal with a song.',
  charismaMultiplier: 1.15,
};

export const beastSurvivorBackground: Background = {
  name: 'Beast Survivor',
  description:
    "You are the only survivor of a beast attack that claimed the lives of the rest of your family. The physical and emotional scars will never leave you and ever since, you've thrown yourself into every attack on the spirit beasts, aimed to take revenge for your loss.",
  rawStats: {
    maxhp: {
      value: 0.2,
      stat: 'maxhp',
    },
    dr: {
      value: 9,
      stat: undefined,
    },
    barrierDR: {
      value: 9,
      stat: undefined,
    },
  },
};

export const forgeOrphanBackground: Background = {
  name: 'Forge Orphan',
  description:
    'After your parents abandoned you, you apprenticed in a forge. There, you learned the art of crafting with Qi, a rare and much sought-after skill.',
  rawStats: {
    control: {
      value: 0.15,
      stat: 'control',
    },
    intensity: {
      value: 0.15,
      stat: 'intensity',
    },
    maxpool: {
      value: 0.1,
      stat: 'maxpool',
    },
  },
};

export const gamblersDredgeBackground: Background = {
  name: "Gambler's Dredge",
  description:
    'As the child of a debt riddled family your life was difficult, especially after the collectors took you away. Tasked with appeasing the guests, you encountered all sides of humanity, sometimes a wrong order could spell your end. Despite the hardships, you picked up many tricks of the trade.',
  rawStats: {
    critchance: {
      value: 3,
      stat: undefined,
    },
    critmultiplier: {
      value: 20,
      stat: undefined,
    },
  },
};

export const alchemistsApprenticeBackground: Background = {
  name: "Alchemist's Apprentice",
  description:
    'The village alchemist always needs more herbs, and as an orphan such work was greatly appreciated. Herb gathering was dangerous, however, and many-a-time you had to risk life and limb to return with enough to buy your next meal.',
  rawStats: {
    intensity: {
      value: 0.2,
      stat: 'intensity',
    },
    resistance: {
      value: 10,
      stat: undefined,
    },
    itemEffectiveness: {
      value: 25,
      stat: undefined,
    },
  },
};

export const herbTenderBackground: Background = {
  name: 'Herb Tender',
  description:
    'Maintaining the Nine Mountain Sect herb gardens was hard work, but you welcomed it. A roof over your head, and the odd nibble of the herbs, was a welcome job for a young orphan.',
  rawStats: {
    resistance: {
      value: 9,
      stat: undefined,
    },
    maxtoxicity: {
      value: 0.09,
      stat: 'maxtoxicity',
    },
    maxbarrier: {
      value: 0.09,
      stat: 'maxbarrier',
    },
    maxhp: {
      value: 0.09,
      stat: 'maxhp',
    },
  },
};

export const fallenNobleBackground: Background = {
  name: 'Fallen Noble',
  description:
    'As the scion of a noble family you lived the life of luxury, showered in the greatest pills and elixirs the world had to offer. Your parents were overprotective and meddlesome, so it hurt all the more when scandals were revealed and your house crumbled overnight. You were left with nothing but an empowered body and vestiges of glory.',
  rawStats: {
    power: {
      value: 0.09,
      stat: 'power',
    },
    artefactpower: {
      value: 0.09,
      stat: 'artefactpower',
    },
  },
};

export const streetUrchinBackground: Background = {
  name: 'Street Urchin',
  description:
    'You were born on the streets, where any object was a tool to be flung at your enemies in an instant. You learned to be quick and agile, but your body suffered for it.',
  socialStats: {
    pillsPerRound: 1,
  },
  rawStats: {
    maxhp: {
      value: -0.15,
      stat: 'maxhp',
    },
    control: {
      value: -0.25,
      stat: 'control',
    },
  },
};

export const childBackgrounds: Background[] = [
  troubadourBackground,
  beastSurvivorBackground,
  forgeOrphanBackground,
  gamblersDredgeBackground,
  alchemistsApprenticeBackground,
  herbTenderBackground,
  fallenNobleBackground,
  streetUrchinBackground,
];
