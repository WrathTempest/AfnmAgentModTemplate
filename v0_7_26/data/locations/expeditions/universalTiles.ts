import {
  EntranceTile,
  ExitTile,
  ExpeditionTiles,
  ExtractTile,
  RestTile,
} from '../../../types/expedition';
import {
  arrivalZoneName,
  collapsedCourtyardName,
  exitArrayName,
  unstableRiftName,
} from './universalLocations/universalNames';

import entranceIcon from '../../../assets/expedition/entrance.png';
import exitIcon from '../../../assets/expedition/exit.png';
import extractIcon from '../../../assets/expedition/extract.png';
import courtyardIcon from '../../../assets/expedition/collapsedCourtyard.png';

import arrivalZoneBG from '../../../assets/expedition/backgrounds/arrivalZoneBG.png';
import exitArrayBG from '../../../assets/expedition/backgrounds/exitArrayBG.png';
import extractBG from '../../../assets/expedition/backgrounds/extractBG.png';
import courtyardBG from '../../../assets/expedition/backgrounds/collapsedCourtyardBG.png';

export const entranceTile: EntranceTile = {
  kind: 'entrance',
  name: arrivalZoneName,
  icon: entranceIcon,
  bg: arrivalZoneBG,
  description: 'The entry point from which you arrived to this region.',
  rarity: 'mundane',
  intro: [
    {
      kind: 'text',
      text: `Your surroundings are grey monotone with little life to be seen. You appear to be situated within the ruins of an impressive building, now only apparent by the foundation this array lies on.`,
    },
    {
      kind: 'text',
      text: `Finding no immediate threat, you calm your nerves and your churning stomach before preparing to begin your expedition.`,
    },
    { kind: 'expeditionCompanionEvents', phase: 'arrival' },
  ],
};

const exitTile: ExitTile = {
  kind: 'exit',
  name: exitArrayName,
  icon: exitIcon,
  bg: exitArrayBG,
  description:
    'This location houses an ancient array. Activation of this array will allow you to safely leave the expedition.',
  rarity: 'transcendent',
  intro: [
    {
      kind: 'text',
      text: `You wearily march forth through yet another drab and empty area. The accumulated fatigue has slown you down, and you wish for nothing but the exit.`,
    },
    {
      kind: 'text',
      text: `As if answering your prayers, you crest a hill and discover a ruin that stands more complete than much of what you've encountered yet. You slowly trudge down the hill to investigate.`,
    },
    {
      kind: 'text',
      text: `You make your way through the ruins, passing courtyard after courtyard before arriving at the center structure, or what's left of it. The ornate, albeit faded, designs indicate this building was an important zone and given how it's walls are mostly preserved, the materials were extraordinarily as well.`,
    },
    {
      kind: 'text',
      text: `As you step inside you find the sole purpose of this build was to house an intricate formation. Countless inscriptions cover the floor resulting in one of the most complex spatial positioning formations you have ever seen. This must be the exit you were looking for.`,
    },
  ],
};

const extractTile: ExtractTile = {
  kind: 'extract',
  extractCount: 1,
  name: unstableRiftName,
  icon: extractIcon,
  bg: extractBG,
  description:
    'An unstable rift has split the air into overlapping reflections. Clever use of the space may prove fruitful.',
  rarity: 'resplendent',
  intro: [
    {
      kind: 'text',
      text: `The air fractures around you as you narrowly avoid a new rip in space. Kicking a small rock, it rolls and 'appears' in a different place. Yet the stone you kicked continues to roll forward unimpeded.`,
    },
    {
      kind: 'text',
      text: `You chart where the gaps overlap and mark the points where the rift holds steady. The work takes weeks, but the surrounding distortions tear apart every mindless beast that strays too close.`,
    },
    {
      kind: 'text',
      text: `With the array carved into the stone, you connect it to the most stable seam. With bated breath, you activate it and watch as the glow traces warpedly through the lines dilligently connected throughout the region.`,
    },
  ],
};

const restTile: RestTile = {
  kind: 'rest',
  baseRestore: 25,
  name: collapsedCourtyardName,
  icon: courtyardIcon,
  bg: courtyardBG,
  description:
    'The surroundings of this area are flat and vast, providing a suitable location for extended rest and recuperation.',
  rarity: 'incandescent',
  intro: [
    {
      kind: 'text',
      text: `You find yourself in a massive courtyard. The walls are standing strong, but the buildings within have all collapsed and been reclaimed by the land.`,
    },
    {
      kind: 'text',
      text: `Despite the lack of overhead shelter, this location provides unmatched visual clarity of it's surroundings. Paired with the wall, you can safely take the opportunity to erase some of the fatigue slowing you down.`,
    },
  ],
};

export const universalExpeditionTiles: ExpeditionTiles[] = [
  entranceTile,
  exitTile,
  extractTile,
  restTile,
];
