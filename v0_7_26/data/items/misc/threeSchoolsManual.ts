import type { MiscItem } from '../../../types/item';
import type { UnlockTechniqueStep } from '../../../types/event';
import { vaultTriSchoolTechniques } from '../../techniques/dual/5/sectVault';
import manualIcon from '../../../assets/manual/threeSchoolsManual.png';
const manualName = 'Three Schools Manual';
export const threeSchoolsManual: MiscItem = {
  kind: 'misc',
  name: manualName,
  icon: manualIcon,
  stacks: 1,
  realm: 'pillarCreation',
  rarity: 'incandescent',
  valueTier: 0,
  description:
    'Written by a cultivator who hoped to become the seventh progenitor, this manual preserves the discoveries of centuries spent searching for a new school of cultivation. The search consumed their inheritance, but their experiments with combining three schools eventually persuaded their sceptical teacher to accompany them on another expedition. Before departing, they entrusted the manuscript to the Nine Mountain Sect so that others could continue their work.',
  actions: [
    {
      name: 'Study the three-school forms',
      event: [
        {
          kind: 'text',
          text: 'You open the manual to study its contents. It is an account of the research of a cultivator that lived during the height of the Yichan court. Throughout he goes into depth on the interactions between the schools, and his musings on what such a thing could lead to.',
        },
        {
          kind: 'text',
          text: '<i>It is strange, really. How connected every technique feels. Qi in its base form is fully unwieldable, but when filtered through the soul of a living creature it can be shaped into all manner of strange forms.</i>',
        },
        {
          kind: 'text',
          text: '<i>This begins with the simple in the bodies of those who remain mundane, the expulsion of qi to attack or defend from blows. However, certain forms have a greater... affinity one could say, for becoming more than a mere surge of energy.</i>',
        },
        {
          kind: 'text',
          text: '<i>This is what I feel the schools are. Stable patterns of qi, just like there are some formations that are more stable than others. In fact, my theory is that they are intrinsically the same, and if one could slow down a technique and inspect it during its activation one would find infinitesimally small formation patterns shaping and directing the qi.</i>',
        },
        {
          kind: 'text',
          text: '<i>This leads to a simple conclusion. There is an underlying logic. A language that unites all the techniques. Their shared origin. That is what I have been seeking, though to little avail.</i>',
        },
        {
          kind: 'text',
          text: '<i>However, it is not in vain. In the following pages are some experiments that have borne fruit. Stable patterns of qi manipulation to fuse the schools to one. Sadly, I must admit it is barely half of the result I hoped to achieve, but it is a start.</i>',
        },
        ...vaultTriSchoolTechniques.map<UnlockTechniqueStep>((technique) => ({
          kind: 'unlockTechnique',
          technique: technique.name,
        })),
      ],
    },
  ],
};
