import { ManualItem } from '../../../types';
import { plantThornspitter } from '../../techniques/blossom/manual/1/plantThornspitter';
import { ironRose } from '../../techniques/blossom/1/ironRose';
import { razorRose } from '../../techniques/blossom/1/razorRose';
import { fungalMycelium } from '../../techniques/blossom/1/fungalMycelium';

export const thornspitterPlantingFormsManual: ManualItem = {
  name: 'Thornspitter Planting Forms',
  icon: plantThornspitter.icon,
  realm: 'bodyForging',
  kind: 'manual',
  highlightTechnique: plantThornspitter.name,
  style: {
    name: 'Thornspitter Planting Forms',
    stances: [
      {
        name: 'Prepare the Bed',
        stance: [ironRose.name, razorRose.name, fungalMycelium.name],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Feed the Hedge',
        stance: [ironRose.name, plantThornspitter.name, razorRose.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Thorns at the Gate',
        stance: [razorRose.name, ironRose.name, ironRose.name],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    "Devised by the elders of the Nine Mountain Sect in the year 45 of the Meihua calendar, this beginner manual reflects a delicate balance between reverence for Progenitor Ying Meihua and the sect's traditional roots in the faith of Progenitor Dong Tiang. With Ying Meihua's ascension still fresh in memory, the sect released this work to attract disciples toward Blossom affinity cultivation, presenting these techniques in a simple, accessible manner that would establish the path as one of the sect's two primary traditions.",
  stacks: 1,
  rarity: 'qitouched',
};
