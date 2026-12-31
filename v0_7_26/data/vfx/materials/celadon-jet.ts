import type { VfxSprite } from '../../../types/vfx';
import celadonJetAsset from '../../../assets/vfx/choreography/neutral/celadon-jet.png';

export const celadonJet: VfxSprite = {
  name: 'celadon-jet',
  kind: 'beam',
  image: celadonJetAsset,
  columns: 4,
  rows: 1,
  frames: 4,
  content: {
    x: 78,
    y: 182,
    width: 671,
    height: 198,
  },
  pivot: {
    x: 400,
    y: 272,
  },
  framesPerSecond: 5.5,
  clock: 'real',
};
