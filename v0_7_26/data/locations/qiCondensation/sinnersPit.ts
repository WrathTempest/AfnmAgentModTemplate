import { GameLocation } from '../../../types/location';
import { bonePileName, sinnersPitName } from '../locationNames';
import { bonePile } from './bonePile';

import icon from '../../../assets/locations/icon/sinnersPit.png';
import bg from '../../../assets/locations/bg/sinnersPit.png';
import { linghunTorchbearer } from '../../monsters/qiCondensation/linghunTorchbearer';
import { siwangZhiling } from '../../monsters/qiCondensation/siwangZhiling';
import { hungryGhoulRealmbreaker } from '../../monsters/bodyForging/hungryGhoul';
import { lingxiSpookedEvent } from '../../encounters/rareCharacterInteractions';
import { realmbreaker } from '../../../util/realmbreaker';

export const sinnersPit: GameLocation = {
  name: sinnersPitName,
  battleArena: 'shadowRavine',
  description:
    'At the far end of the valley lies the Sinners Pit, a gaping wound in the rock with almost-vertical sides, that drops into an unknown darkness. The worst criminals Shen Henda has ever faced have been executed here, pierced with a Soul Slaying Needle and tossed into its darkness, so they can never again enter the cycle of rebirth.',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  image: bg,
  icon: icon,
  screenEffect: 'mist',
  music: 'Valley',
  ambience: 'Wind',
  size: 'small',
  position: { x: -1493, y: -1510 },
  events: [lingxiSpookedEvent],
  unlocks: [
    {
      location: bonePile,
      distance: 3,
      exploration: 1,
      event: [
        {
          kind: 'text',
          text: 'Almost without warning, the pit ends at the roof of a cavern. Below you stretches an expanse of broken coffins, tombs, and countless other remains. The qi here is wrong, broken, wild, powerful. A promise of dangers, but rewards in equal measure.',
        },
        {
          kind: 'unlockLocation',
          location: bonePileName,
        },
      ],
    
      waypoints: [{ x: -1433, y: -1281 }],
},
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: linghunTorchbearer,
      intro: [
        {
          kind: 'text',
          text: 'A sudden light illuminates the oppressive gloom of the descent down the sheer walls of the Sinners Pit. Pale and sickly, it flickers strangely in and out of view, something about its nature proving deeply unsettling to your eyes. Then you spot the source of the light, a ghostly form grasping an ethereal torch. And it rushes your way.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: siwangZhiling,
      intro: [
        {
          kind: 'text',
          text: 'A shriek shatters the stillness of the descent down the pit, forcing you to slam your hands over your ears, nearly sending you toppling down into the blackness. Out of the dark rushes a spectral form, all billowing soul-matter and burning rents of qi. It wails once more, the sound piercing you to your very core, before swooping in to attack.',
        },
      ],
    },
    {
      rarity: 'incandescent',
      condition: '1',
      enemy: realmbreaker(hungryGhoulRealmbreaker)[0],
      intro: [
        {
          kind: 'text',
          text: 'The stench hits you long before you see the source of it — rot and corrupted qi pooled thick at the base of the descent, denser than anything you have encountered higher in the pit. The shape hunched at the far wall is massive, body swollen with stolen life-force drawn from decades of executed souls discarded into this place. Its eyes find you in the dark, burning cold and bright, and it rises.',
        },
      ],
    },
  ],
};
