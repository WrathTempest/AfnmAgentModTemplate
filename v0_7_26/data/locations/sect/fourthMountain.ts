import foundersMarkEmblemIcon from '../../../assets/ui/location/buildings/founders-mark.png';
import fourthMountainSceneImage from '../../../assets/locations/isometric/fourthMountain.jpg';
import { GameLocation } from '../../../types/location';

import icon from '../../../assets/locations/icon/fourthMountain.png';
import bg from '../../../assets/locations/bg/fourthMountain.png';
import { fourthMountainName, nineMountainSectName } from '../locationNames';
import { maxRealmAffinity } from '../../../util/maxRealmAffinity';
import { meihuaChosen } from '../../destinies/meihuaChosen';
import { foundersMarkUnlocked } from '../../quests/questFlags';

import altarBuffIcon from '../../../assets/altar/meditativeStrength.png';
import { foundersEcho, foundersEchoDroplet } from '../../monsters/coreFormation/foundersEcho';
import { hemorrhagicOverload } from '../../techniques/dual/4/masterTrial/hemorrhagicOverload';
import { lightningPalm } from '../../techniques/dual/4/masterTrial/lightningPalm';

import { foundersMarkBeaten } from '../../flags/eventFlags';

export const fourthMountain: GameLocation = {
  locationArt: fourthMountainSceneImage,
  name: fourthMountainName,
  battleArena: 'mountainTerrace',
  description:
    'The fourth mountain of the Nine Mountain Sect. It is said that here was where Ying Meihua first made her revelation on the nature of the fist arts, untold eons ago. The great formation of the Ninth Mountain is reinforced here, allowing disciples to seek a communion with the founder in an attempt to replicate some of her feats.',
  image: bg,
  screenEffect: 'driftingLeaves',
  music: 'Sect',
  ambience: 'Wind',
  icon,
  size: 'small',
  position: { x: 405, y: 564 },
  unlocks: [],
  buildings: [
    {
      kind: 'altar',
      buff: {
        name: 'Meditative Strength',
        icon: altarBuffIcon,
        canStack: true,
        stats: {
          power: {
            value: 0.25,
            stat: 'power',
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      breakthroughReward: {
        combatStats: {
          artefactpower: { value: 0.1, stat: 'artefactpower' },
        },
      },
    
      position: { x: 0.500797338881483, y: 0.5733873688295792 },
},
    {
      kind: 'custom',
      name: "Founder's Mark",
      condition: `${foundersMarkUnlocked} == 1 && ${foundersMarkBeaten} == 0`,
      icon: foundersMarkEmblemIcon,
      eventSteps: [
        {
          kind: 'text',
          text: 'A large building stands before you, its surface covered in tightly woven script. Its surface is clean and smooth, evidently regularly maintained by the sect. Stepping forward, you touch the stone door, then suddenly you are <i>inside</i>. Surrounding you is a chamber of stone, lit by a soft, golden light. The air is still and cool, and you feel a sense of peace settle over you. Then, something stirs, a power that rises to a crescendo and bursts forth as an ear-splitting roar.',
        },
        {
          kind: 'text',
          text: `"PROVE YOUR MIGHT." A voice booms out, echoing through the chamber.`,
        },
        {
          kind: 'combat',
          enemies: [foundersEcho],
          victory: [],
          defeat: [
            {
              kind: 'text',
              text: "You are thrown from the chamber, landing hard on the mountain's slope. The door closes behind you, and you are left alone.",
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          kind: 'text',
          text: `"PROVE YOUR FAVOUR." A voice booms out, echoing through the chamber. You feel something inspect you for a moment.`,
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${meihuaChosen[0].upgradable?.key} > 0 || fist >= ${maxRealmAffinity['coreFormation']}`,
              children: [],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'text',
                  text: `"YOU HAVE NOT BEEN CHOSEN." A voice booms out, echoing through the chamber. "PROVE YOUR DEDICATION TO THE FOUNDER TO PASS."`,
                },
                {
                  kind: 'text',
                  text: 'Then, suddenly, you are outside once more.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
        {
          kind: 'text',
          text: `"YOU HAVE BEEN CHOSEN." The voice booms out once more. Then, it fades, to be replaced with a female voice that rings with power and conviction.`,
        },
        {
          kind: 'text',
          text: `"Welcome, disciple of mine. Your presence here, in this mark, has proven your dedication to my arts. Those of the <elem>fist</elem>. So you have earned the right to some guidance from this great one. Listen well, and learn."`,
        },
        {
          kind: 'text',
          text: `"What is a technique? I pondered on this question for a great many years, seeing the arts of <elem>blood</elem> and <elem>blossom</elem> battle throughout the devastated lands that I called my home. Why does shaping qi just <i>so</i> cause such spectacular results, far beyond what qi is shown to do on its own? And why do the great beasts that battle endlessly seem able to draw so much more from qi than we?"`,
        },
        {
          kind: 'text',
          text: `"That is the key, I saw. The beasts. Somehow, they had a connection to knowledge we did not. A secret so blatantly wielded, and yet we ignored it for eons. Wyrm Tiger, Colossal Se, both turning golden power upon each other in explosive displays of might. I took that power, learnt from it, and I made it my own."`,
        },
        {
          kind: 'text',
          text: `"Why do I tell you this, disciple? Because you must understand something fundamental. The techniques, the <elem>fist</elem> arts, they do not exist alone, solitary pillars of might. They were birthed from the world itself, intertwined with it on a fundamental level. And that world is changing, the simple truths of the past are no more."`,
        },
        {
          kind: 'text',
          text: 'Suddenly, the qi of the chamber shifts once more, and two crystals manifest out of the air before you. One is a deep, rich red, shot with gold, and the other the colour of the sky at midday, also shot with brilliant golden flecks.',
        },
        {
          kind: 'text',
          text: `"Here is the manifestation of this principle. A link to what came before, and a link to what is yet to come. Reach out your hands, disciple, and take their truths into your heart."`,
        },
        {
          kind: 'text',
          text: 'Almost involuntarily, you raise your hands and touch each crystal in turn. In an instant, they dissolve and you <i>know</i>.',
        },
        {
          kind: 'unlockTechnique',
          technique: hemorrhagicOverload.name,
        },
        {
          kind: 'unlockTechnique',
          technique: lightningPalm.name,
        },
        {
          kind: 'flag',
          flag: foundersMarkBeaten,
          value: '1',
          global: true,
        },
        {
          kind: 'text',
          text: `"Go now disciple. Strive to rise above your previous self, for the world marches on, and you must march with it." The voice begins to fade, and you barely hear the last few words. "And if you wish to test your strength, that to resist the tide of history, then return here. I will be waiting."`,
        },
        {
          kind: 'text',
          text: `Then, you are outside once more, the door closed behind you. The mark is silent, and you are left alone.`,
        },
      ],
    
      position: { x: 0.2151115153176274, y: 0.8169949099159612 },
},
    {
      kind: 'custom',
      name: "Founder's Mark",
      condition: `${foundersMarkUnlocked} == 1 && ${foundersMarkBeaten} == 1`,
      icon: foundersMarkEmblemIcon,
      eventSteps: [
        {
          kind: 'text',
          text: "As you enter the Founder's Mark, the voice of the echo within greets you.",
        },
        {
          kind: 'text',
          text: `"So, you have returned to test yourself against the might of the Founder. Very well. Let us see if you have the strength to resist the tide of history."`,
        },
        {
          kind: 'combat',
          enemies: [foundersEchoDroplet],
          victory: [],
          defeat: [
            {
              kind: 'text',
              text: "You are thrown from the chamber, landing hard on the mountain's slope. The door closes behind you, and you are left alone.",
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          kind: 'analytics',
          type: 'progression',
          eventName: 'foundersEchoDropletBeaten',
        },
        {
          kind: 'text',
          text: `"Truly remarkable, you have a strength that few can match. Return when you wish to test yourself once more."`,
        },
      ],
    
      position: { x: 0.3138997097188134, y: 0.3956971623901005 },
},
  ],
  reputationName: nineMountainSectName,
};
