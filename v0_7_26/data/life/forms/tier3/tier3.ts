import { mirrorSageEvolutions } from './mirrorSage/mirrorSage';
import { phantasmalBastionEvolutions } from './phantasmalBastion/phantasmalBastion';
import { arrayArchitectEvolutions } from './arrayArchitect/arrayArchitect';
import { crimsonScribeEvolutions } from './crimsonScribe/crimsonScribe';
import { phantomScribeEvolutions } from './phantomScribe/phantomScribe';
import { destinedHarbingerEvolutions } from './destinedHarbinger/destinedHarbinger';
import { fateConduitEvolutions } from './fateConduit/fateConduit';
import { fatespinnerEvolutions } from './fatespinner/fatespinner';
import { nightmareWeaverEvolutions } from './nightmareWeaver/nightmareWeaver';

export const tier3 = [
  ...mirrorSageEvolutions,
  ...nightmareWeaverEvolutions,
  ...phantasmalBastionEvolutions,
  ...arrayArchitectEvolutions,
  ...crimsonScribeEvolutions,
  ...phantomScribeEvolutions,
  ...destinedHarbingerEvolutions,
  ...fateConduitEvolutions,
  ...fatespinnerEvolutions,
];
