import { ManualItem } from '../../../types';
import { necroticSpores } from '../../techniques/blossom/manual/1/necroticSpores';
import { ironRose } from '../../techniques/blossom/1/ironRose';
import { razorRose } from '../../techniques/blossom/1/razorRose';
import { fungalMycelium } from '../../techniques/blossom/1/fungalMycelium';

export const rottingThornSporeArtManual: ManualItem = {
  name: 'Rotting Thorn Spore Art',
  icon: necroticSpores.icon,
  realm: 'bodyForging',
  kind: 'manual',
  highlightTechnique: necroticSpores.name,
  style: {
    name: 'Rotting Thorn Spore Art',
    stances: [
      {
        name: 'Turn the Soil',
        stance: [ironRose.name, razorRose.name, fungalMycelium.name],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Shake the Spores',
        stance: [ironRose.name, necroticSpores.name, necroticSpores.name],
        stanceRule: {
          kind: 'conditional',
          blocks: [{ conditions: [{ condition: 'Fungal', check: '>=', value: 30 }] }],
          rootOperator: 'AND',
        },
      },
      {
        name: 'Cut Back the Roses',
        stance: [ironRose.name, ironRose.name, razorRose.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
    ],
  },
  description:
    'Life proliferates, and when harnessed its power becomes both gentle and fierce. Through the propagation of roses Blossom cultivators can achieve remarkable feats, such as insurmountable shields of petals or razor-sharp thorns to shred their enemies. The drawings in the margin show what grows beneath the fallen petals. At first you can barely make out the white threads amongst the roots. By the last drawing they reach from one rose to the next, and a tap on the stem shakes spores over the hand that struck it. Once they settle on an opponent, every technique he performs opens his wounds afresh.',
  stacks: 1,
  rarity: 'qitouched',
};
