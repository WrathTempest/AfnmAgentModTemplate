import { Character } from '../../../types/character';
import { EventStep } from '../../../types';

// Art prompt: 1woman, solo female character, only one person, adult Jade Serpent Sect elder, full body, natural adult proportions, tall slender build, cool pale skin, very long jade-green hair loosely tied back with a leaf-shaped hairpin, sharp green eyes, composed severe expression, commanding idle pose with hands relaxed at her sides, layered emerald, pale celadon, and antique-gold sect robes, circular serpent emblems suspended behind her shoulders, scale-patterned sash, divided sleeves, green slippers
import image from '../../../assets/npc/tanBingyu.png';
import tanBingyuBowingPose from '../../../assets/npc/tanBingyu-bowing.png';
import tanBingyuExaminingPose from '../../../assets/npc/tanBingyu-examining.png';
import tanBingyuOfferingPose from '../../../assets/npc/tanBingyu-offering.png';
import tanBingyuPointingPose from '../../../assets/npc/tanBingyu-pointing.png';
import tanBingyuSternPose from '../../../assets/npc/tanBingyu-stern.png';
import portrait from '../../../assets/npc/tanBingyuPortrait.png';

import { tanBingyuName } from '../characterNames';
import { jadeSerpentSectName } from '../../locations/locationNames';

export const tanBingyuMet = 'tanBingyuMet';
export const bloomCleansingLastMonth = 'bloomCleansingLastMonth';

export const bingyuChamberArrivalSteps: EventStep[] = [
  {
    kind: 'text',
    text: `You step down into a half-sunken room walled in pale, veined jade, the air cool with crushed sandalwood and copper. A shallow basin of running water cuts a channel along the far wall to a grate set into the floor. Above it, names crowd the stone in tight columns, some old enough that moss has filled the strokes.`,
  },
  {
    kind: 'setCharacter',
    character: tanBingyuName,
  },
  {
    kind: 'text',
    text: `A woman in dark sect robes turns from sharpening a carving stylus on a whetstone. Her face is partially obscured by a thick streak of faint-glowing green crystal, sealing her left eye and running from hair to jaw. Behind her float two artefacts, qi pulsing from them in waves that seem to scan over you, looking for something within.`,
  },
];

export const bingyuIntroSpeechSteps: EventStep[] = [
  {
    kind: 'speech',
    character: tanBingyuName,
    pose: 'examining',
    text: `She looks you over once before she speaks. "So this is your first time down here. The sect does not usually invite outsiders this far inside its grounds, so I will assume someone above me decided you had earned the right. Most of the cultivators I see have already pushed the Bloom past anything a pill or a breathing form can clear out of them." She sets the stylus across the whetstone. "My name is Tan Bingyu, and I am the one who pulls the Bloom back out of cultivators when it gets that deep, whether they wear our colours or only happen to fight alongside us."`,
  },
  {
    kind: 'speech',
    character: tanBingyuName,
    text: `"How much I can pull out of you depends on your cultivation. The deeper your realm, the more I can take from you in a single sitting. Once a draw is finished, you do not sit on this bench again for six months. If you come back any sooner than that, I will turn you around at the door and send you straight back up the steps."`,
  },
  {
    kind: 'speech',
    character: tanBingyuName,
    pose: 'stern',
    text: `"There is also the matter of payment. As with most things, around here, we only accept Serpent Tokens. Three of them buy you a single draw, and the only place you will earn them is the request board upstairs."`,
  },
  {
    kind: 'flag',
    flag: tanBingyuMet,
    value: '1',
    global: true,
  },
];

export const tanBingyu: Character = {
  name: tanBingyuName,
  allegiance: 'Jade Serpent Sect',
  bio: `An inner disciple of the Jade Serpent Sect who tends the cleansing chamber beneath the sect grounds. She wears her left hand wrapped in linen below the elbow and bears a thin streak of jade-green discolouration tracing from beneath her right eye to the corner of her jaw, the residue of years spent drawing the Bloom out of every cultivator the sect lets through her door, from inner disciples to contracted miners to the rare outside ally who has earned a place at her bench. Once a promising pressure-cultivator who tried to ascend by feeding on the Bloom's pressure directly. The gamble cost her a partner, most of her cultivation, and a path that would never lead higher. She remains in the chamber because no one else can stomach the work, and because she still owes the ledger of names she keeps on the wall above the rinse basin.`,
  condition: '0',
  gender: 'female',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'pillarCreation',
      realmProgress: 'Late',
      stats: [],
      talkInteraction: [],
      encounters: [],
      locations: [
        {
          kind: 'static',
          location: jadeSerpentSectName,
          condition: '1',
        },
      ],
    },
  ],
  image: image,
  poses: {
    bowing: tanBingyuBowingPose,
    examining: tanBingyuExaminingPose,
    offering: tanBingyuOfferingPose,
    pointing: tanBingyuPointingPose,
    stern: tanBingyuSternPose,
  },
  portrait: portrait,
};
