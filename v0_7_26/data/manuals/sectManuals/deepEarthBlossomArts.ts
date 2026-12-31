import { ManualItem } from '../../../types';
import { amassingCompost } from '../../techniques/blossom/manual/2/amassingCompost';
import { ironRose } from '../../techniques/blossom/1/ironRose';
import { radiantRose } from '../../techniques/blossom/2/radiantRose';
import { razorRose } from '../../techniques/blossom/1/razorRose';
import { fungalMycelium } from '../../techniques/blossom/1/fungalMycelium';
import { fungalBlight } from '../../techniques/blossom/2/fungalBlight';
import { seedIronRose } from '../../techniques/blossom/2/seedIronRose';

export const deepEarthBlossomArtsManual: ManualItem = {
  name: 'Deep Earth Blossom Arts',
  icon: amassingCompost.icon,
  realm: 'meridianOpening',
  kind: 'manual',
  highlightTechnique: amassingCompost.name,
  style: {
    name: 'Deep Earth Blossom Arts',
    stances: [
      {
        name: 'Lay the Bed',
        stance: [ironRose.name, radiantRose.name, razorRose.name, amassingCompost.name],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Sow in Humus',
        stance: [fungalMycelium.name, fungalBlight.name, seedIronRose.name, seedIronRose.name],
        stanceRule: { kind: 'opener', position: 1 },
      },
      {
        name: 'Turn the Early Bloom',
        stance: [radiantRose.name, seedIronRose.name, seedIronRose.name, amassingCompost.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Turn the Late Bloom',
        stance: [razorRose.name, seedIronRose.name, seedIronRose.name, amassingCompost.name],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    "From rot springs new life, for what appears to be an ending is merely the first breath of something reborn. Blossom cultivators who understand this truth can harvest the cycle endlessly, transforming decay into renewed power with each passing season. Though every generation of blossoms must eventually wither and fall, Progenitor Dong Tiang's teachings emphasise the sacred importance of rot itself, guiding disciples to weaponise every stage of this eternal cycle.",
  stacks: 1,
  rarity: 'qitouched',
};
