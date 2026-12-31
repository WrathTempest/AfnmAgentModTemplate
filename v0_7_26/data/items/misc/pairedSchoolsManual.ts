import type { UnlockTechniqueStep } from '../../../types/event';
import type { MiscItem } from '../../../types/item';
import { descendingLotus } from '../../techniques/dual/4/sectVault/descendingLotus';
import { goldenTransmutation } from '../../techniques/dual/4/sectVault/goldenTransmutation';
import { heavensRuleTheSkies } from '../../techniques/dual/4/sectVault/heavensRuleTheSkies';
import { profaneSoulspark } from '../../techniques/dual/4/sectVault/profaneSoulspark';

import icon from '../../../assets/manual/PairedSchoolsManual.png';

const manualName = 'Paired Schools Manual';
const pairedTechniques = [
  profaneSoulspark,
  goldenTransmutation,
  descendingLotus,
  heavensRuleTheSkies,
];

export const pairedSchoolsManual: MiscItem = {
  kind: 'misc',
  name: manualName,
  icon,
  description:
    "Four foldouts pull at the stitching of this heavy manual. Each opens to combat diagrams in two inks, with the figures overlapping where one school's movement becomes the next. Notes from several instructors crowd the margins and cross the creases. Blood-red channels disappear beneath a thundercloud on the first sheet. On the second, gold leaf fills the broken outline of a puppet.",
  realm: 'coreFormation',
  rarity: 'incandescent',
  stacks: 1,
  valueTier: 0,
  actions: [
    {
      name: 'Study the paired forms',
      event: [
        {
          kind: 'text',
          text: 'You loosen the clasp and spread the four foldouts across a table. A tournament record is sewn before the first diagram. Pinholes mark its corners, and two colours of ink have soaked through the paper around the drawing of a single stance.',
        },
        {
          kind: 'text',
          text: '<i>In the final bout, the disciple opened a cut across their palm. Their opponent advanced while the blood was still falling. Thunder struck through the ring before the disciple had finished turning into a Cloud stance. The judges awarded the bout, then sent the record to both instructors.</i>',
        },
        {
          kind: 'text',
          text: 'One instructor marked the cut as the start of a Blood form. The other traced the resulting Thunder back through the Cloud stance. Their corrections cross at the wrist of the sketched figure. The following sheets hold trials by other teachers, with failed routes struck through and four surviving forms circled in darker ink.',
        },
        {
          kind: 'text',
          text: 'You trace the first form, <i>Profane Soulspark</i>. A red channel carries the cost of the cut into the black strokes of the thundercloud. When you feed a thread of qi along it, the skin beneath your fingertip stings and three small marks flare inside the cloud. The next channel returns to the red figure, ready for another movement.',
        },
        {
          kind: 'text',
          text: 'On the second foldout, <i>Golden Transmutation</i> begins with a puppet drawn in broken charcoal lines. Its fragments have been pasted beneath the outline of a gold-leaf sentinel. Nine flow marks cross the seam between them. You follow the marks with your hand until breaking the first figure and raising the second take the same turn of your wrist.',
        },
        {
          kind: 'text',
          text: 'The third sheet sets <i>Descending Lotus</i> over a fist stance. Fungal spots crowd the lotus petals, and each painted impact ends in a fresh rot mark. You plant your heel beside the table and follow the falling stroke from the page. The pressure runs up your leg and settles behind your knuckles.',
        },
        {
          kind: 'text',
          text: 'On the last sheet, <i>Heavens Rule the Skies</i> carries Sunlight into Moonlight beneath a ring of Thunder. The return route passes through Gale and closes around a barrier diagram. You turn the sheet as the notes direct and repeat both routes with your qi until each change of light carries the cloud form into place.',
        },
        {
          kind: 'text',
          text: 'You close the foldouts and repeat each transition without the diagrams. The first brings a sharp pulse to your fingertip. The last steadies your breathing as the current turns back. The paper has split along its old creases by the time you set the spent binding aside.',
        },
        { kind: 'removeItem', item: { name: manualName }, amount: '1' },
        ...pairedTechniques.map<UnlockTechniqueStep>((technique) => ({
          kind: 'unlockTechnique',
          technique: technique.name,
        })),
      ],
    },
  ],
};
