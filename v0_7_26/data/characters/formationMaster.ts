import { Character } from '../../types';
import {
  formationCoreII,
  formationCoreIII,
  formationCoreIV,
  formationCoreV,
} from '../items/artefacts/formationCore';
import { formationBeadRecipe } from '../items/recipes/formationPart/formationBeadRecipe';
import { formationBellRecipe } from '../items/recipes/formationPart/formationBellRecipe';
import { formationBladeRecipe } from '../items/recipes/formationPart/formationBladeRecipe';
import { formationPoisonRecipe } from '../items/recipes/formationPart/formationPoisonRecipe';
import {
  formationShieldRecipe,
  formationShieldVRecipe,
} from '../items/recipes/formationPart/formationShieldRecipe';
import {
  formationTonicRecipe,
  formationTonicVRecipe,
} from '../items/recipes/formationPart/formationTonicMistRecipe';
import {
  crystalShoreName,
  fallingStarObservatoryName,
  jiaoRestStopName,
  liangTiaoVillageName,
  mausoleumGateName,
  researchCampName,
  shenHendaCityName,
  xiDianOutpostName,
} from '../locations/locationNames';
// Art prompt: 1man, male character, solo, only one person, adult xianxia formation master, full body, natural adult proportions, fair skin, narrow dark eyes, short black goatee, stern tired expression, thick medium-length black hair curling outward at the ends with long bangs covering part of one eye, thin dark headband bearing a large round antique-gold seal over the left temple, standing facing slightly right, grounded idle pose with the right hand gripping a rolled engraved formation scroll down beside the thigh and the left arm relaxed inside the sleeve, high white collar, dark charcoal cross-collar inner robe, long white and cobalt-blue outer coat, ornate bronze shoulder guards, chains of small bronze formation seals crossing the chest, broad red-brown belt with a large circular green-jade buckle, very wide white sleeves edged with carved cream-gold patterns, long pale-grey and dark skirt panels, black cloth boots, several broad cream patterned ribbon tails attached to the coat curling close behind the body
import image from '../../assets/npc/formationMaster.png';
import formationMasterBowingPose from '../../assets/npc/formationMaster-bowing.png';
import formationMasterOfferingPose from '../../assets/npc/formationMaster-offering.png';
import formationMasterPointingPose from '../../assets/npc/formationMaster-pointing.png';
import formationMasterShoutingPose from '../../assets/npc/formationMaster-shouting.png';
import formationMasterSmilingPose from '../../assets/npc/formationMaster-smiling.png';
import { formationWhetstoneRecipe } from '../items/recipes/formationPart/formationWhetstoneRecipe';
import { formationBlade } from '../items/combatConsumables/formationParts/formationBlade';
import { formationBell } from '../items/combatConsumables/formationParts/formationBell';
import { formationPoison } from '../items/combatConsumables/formationParts/formationPoison';
import { formationShield } from '../items/combatConsumables/formationParts/formationShield';
import { formationTonic } from '../items/combatConsumables/formationParts/formationTonic';
import { formationBead } from '../items/combatConsumables/formationParts/formationBead';
import { formationWhetstone } from '../items/combatConsumables/formationParts/formationWhetstone';
import { formationSpindle } from '../items/combatConsumables/formationParts/formationSpindle';
import { formationWard } from '../items/combatConsumables/formationParts/formationWard';
import { formationKnot } from '../items/combatConsumables/formationParts/formationKnot';
import { formationPrism } from '../items/combatConsumables/formationParts/formationPrism';
import { formationTaproot } from '../items/combatConsumables/formationParts/formationTaproot';
import { formationLotus } from '../items/combatConsumables/formationParts/formationLotus';
import { formationSpindleRecipe } from '../items/recipes/formationPart/formationSpindleRecipe';
import { formationWardRecipe } from '../items/recipes/formationPart/formationWardRecipe';
import { formationKnotRecipe } from '../items/recipes/formationPart/formationKnotRecipe';
import { formationPrismRecipe } from '../items/recipes/formationPart/formationPrismRecipe';
import { formationTaprootRecipe } from '../items/recipes/formationPart/formationTaprootRecipe';
import { formationLotusRecipe } from '../items/recipes/formationPart/formationLotusRecipe';
import { formationTutorSteps } from '../formations/formationTutorSteps';
import { AutoStories } from '@mui/icons-material';
import { formationMasterName } from './characterNames';
import portraitAsset from '../../assets/npc/formationMasterPortrait.png';

export const formationMaster: Character = {
  gender: 'male',
  name: formationMasterName,
  displayName: 'Formation Master',
  allegiance: undefined,
  bio: 'A master of formations, he is a free cultivator who has found a way to use formations to enhance his power. He is a bit of a showman, and loves to demonstrate his abilities to others. Little information on where he came from is available, but it is common knowledge that there is much frustration present in all of his formation showcases towards the sects and especially the noble houses.',
  condition: '1',
  definitions: [
    {
      kind: 'neutral',
      condition: 'formationMasterMet == 1',
      realm: `pillarCreation`,
      realmProgress: `Late`,
      stats: [],
      locations: [
        {
          kind: 'wander',
          condition: `1`,
          route: [
            { location: researchCampName, duration: { min: 2, max: 4 } },
            { location: shenHendaCityName, duration: { min: 2, max: 4 } },
            { location: mausoleumGateName, duration: { min: 2, max: 4 } },
            { location: jiaoRestStopName, duration: { min: 2, max: 4 } },
            { location: xiDianOutpostName, duration: { min: 2, max: 4 } },
            { location: crystalShoreName, duration: { min: 2, max: 4 } },
            { location: liangTiaoVillageName, duration: { min: 2, max: 4 } },
            { location: fallingStarObservatoryName, duration: { min: 2, max: 4 } },
            { location: liangTiaoVillageName, duration: { min: 2, max: 4 } },
            { location: xiDianOutpostName, duration: { min: 2, max: 4 } },
            { location: jiaoRestStopName, duration: { min: 2, max: 4 } },
            { location: mausoleumGateName, duration: { min: 2, max: 4 } },
            { location: shenHendaCityName, duration: { min: 2, max: 4 } },
          ],
        },
      ],
      encounters: [],
      talkInteraction: [
        {
          event: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= lifeFlourishing',
                  children: [
                    {
                      kind: 'speech',
                      character: formationMasterName,
                      pose: 'bowing',
                      text: `He stops mid-pitch, the formation parts orbiting him slowing as he takes in who has approached. A brief, unhurried bow. "Senior. I confess I did not expect someone of your cultivation to seek me out. What can I help you with?"`,
                    },
                  ],
                },
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: formationMasterName,
                      text: `"Pillar Creation, from the Nine Mountains." He says it mostly to himself, studying you for a moment before his showman's energy settles into something more measured. "You have come farther than most. What can I do for you?"`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: formationMasterName,
                      text: `"Ah.. a disciple of the Nine Mountains. Greetings, what can I do for you?"`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `Ask about his formations parts.`,
                  children: [
                    {
                      kind: 'conditional',
                      branches: [
                        {
                          condition: '1',
                          children: [
                            {
                              kind: 'speech',
                              character: formationMasterName,
                              pose: 'smiling',
                              text: `"A sect disciple is curious about formation parts? Don't you all have your secret techniques, and reserved inheritences? Bah, enough! I'm getting upset just thinking about it."`,
                            },
                            {
                              kind: 'speech',
                              character: formationMasterName,
                              pose: 'smiling',
                              text: `"Whatever the case, you asked about formation parts? I'll teach anyone just the same, so let's start with the basics. The <fmtn>Formation Core</fmtn>."`,
                            },
                            {
                              kind: 'speech',
                              character: formationMasterName,
                              text: `"The heart of a formation, utilizing a core will turn your weak and thin qi threads into robust, precise, and agile forms of control. But what good is empowering yourself you ask? Without a <fmtn>Formation Core</fmtn> it is far too difficult to control each part individually and execute their full power. Speaking of, that's where the <fmtn>Formation Parts</fmtn> come in."`,
                            },
                            {
                              kind: 'speech',
                              character: formationMasterName,
                              pose: 'pointing',
                              text: `"A <fmtn>Combat Formation</fmtn> is only complete when the <fmtn>Formation Parts</fmtn> are in place. Maybe you sect disciples find the effort to set <fmtn>Formation Parts</fmtn> in place to be too tedious, but you are looking too shallowly."`,
                            },
                            {
                              kind: 'speech',
                              character: formationMasterName,
                              text: `"A <fmtn>Combat Formation</fmtn> filled with <fmtn>Formation Parts</fmtn> can easily handle the unexpected nature of combat. It can defend against the fiercest foes, weaken all who enter it, and retaliate with untold fury. Whatever you can imagine can be executed within your <fmtn>Formation</fmtn>."`,
                            },
                            {
                              kind: 'speech',
                              character: formationMasterName,
                              pose: 'smiling',
                              text: `"I hope that explains at least the basics of the merits of <fmtn>Formations</fmtn>. You sacrifice a portion of your time in combat to excel moments later. The complexity of <fmtn>Formations</fmtn> goes much deeper than this short introduction, but practice, and self study are the only way to improve beyond this. I hope you'll at least give it a try, unlike some of your more arrogant colleagues."`,
                            },
                            {
                              kind: 'exit',
                            },
                          ],
                        },
                      ],
                    },
                  ],
                },
                {
                  text: `"Nothing, never mind."`,
                  children: [
                    {
                      kind: 'speech',
                      character: formationMasterName,
                      pose: 'smiling',
                      text: `"Okay...? You're welcome to come back if you need an explanation."`,
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
              ],
            },
          ],
          condition: `1`,
        },
      ],
      shopInteraction: [
        {
          condition: `1`,
          stock: {
            mundane: [],
            bodyForging: [],
            meridianOpening: [
              {
                ...formationCoreII,
                stacks: 1,
              },
              {
                ...formationBladeRecipe,
                stacks: 1,
              },
              {
                ...formationBellRecipe,
                stacks: 1,
              },
              {
                ...formationPoisonRecipe,
                stacks: 1,
              },
              {
                ...formationBlade,
                stacks: 2,
              },
              {
                ...formationBell,
                stacks: 1,
              },
              {
                ...formationPoison,
                stacks: 1,
              },
            ],
            qiCondensation: [
              {
                ...formationCoreIII,
                stacks: 1,
              },
              {
                ...formationShieldRecipe,
                stacks: 1,
              },
              {
                ...formationTonicRecipe,
                stacks: 1,
              },
              {
                ...formationShield,
                stacks: 1,
              },
              {
                ...formationTonic,
                stacks: 1,
              },
              {
                ...formationBlade,
                stacks: 3,
              },
              {
                ...formationBell,
                stacks: 2,
              },
              {
                ...formationPoison,
                stacks: 2,
              },
            ],
            coreFormation: [
              {
                ...formationCoreIV,
                stacks: 1,
              },
              {
                ...formationBeadRecipe,
                stacks: 1,
              },
              {
                ...formationWhetstoneRecipe,
                stacks: 1,
              },
              {
                ...formationBlade,
                stacks: 3,
              },
              {
                ...formationBell,
                stacks: 3,
              },
              {
                ...formationPoison,
                stacks: 3,
              },
              {
                ...formationBead,
                stacks: 1,
              },
              {
                ...formationWhetstone,
                stacks: 1,
              },
            ],
            pillarCreation: [
              {
                ...formationCoreV,
                stacks: 1,
              },
              {
                ...formationShieldVRecipe,
                stacks: 1,
              },
              {
                ...formationTonicVRecipe,
                stacks: 1,
              },
              {
                ...formationSpindleRecipe,
                stacks: 1,
              },
              {
                ...formationWardRecipe,
                stacks: 1,
              },
              {
                ...formationBlade,
                stacks: 5,
              },
              {
                ...formationBell,
                stacks: 3,
              },
              {
                ...formationPoison,
                stacks: 3,
              },
              {
                ...formationBead,
                stacks: 2,
              },
              {
                ...formationWhetstone,
                stacks: 3,
              },
              {
                ...formationSpindle,
                stacks: 2,
              },
              {
                ...formationWard,
                stacks: 2,
              },
            ],
            lifeFlourishing: [
              {
                ...formationKnotRecipe,
                stacks: 1,
              },
              {
                ...formationPrismRecipe,
                stacks: 1,
              },
              {
                ...formationTaprootRecipe,
                stacks: 1,
              },
              {
                ...formationLotusRecipe,
                stacks: 1,
              },
              {
                ...formationKnot,
                stacks: 5,
              },
              {
                ...formationPrism,
                stacks: 2,
              },
              {
                ...formationTaproot,
                stacks: 2,
              },
              {
                ...formationLotus,
                stacks: 2,
              },
            ],
            worldShaping: [],
            innerGenesis: [],
            soulAscension: [],
          },
          costMultiplier: 1.4,
          introSteps: [
            {
              kind: 'speech',
              character: formationMasterName,
              pose: 'smiling',
              text: `"Good to see you again. Are you here for parts, or would you like a recipe to make your own?"`,
            },
          ],
          exitSteps: [
            {
              kind: 'speech',
              character: formationMasterName,
              pose: 'smiling',
              text: `"I hope you found all that you needed. Come back if you need anything else."`,
            },
          ],
        },
      ],
      customInteractions: [
        {
          condition: '1',
          name: 'Learn about Formations',
          icon: AutoStories,
          tooltip: 'Learn how to manipulate formations',
          interaction: {
            event: [...formationTutorSteps],
            condition: '1',
          },
        },
      ],
    },
  ],
  portrait: portraitAsset,
  image: image,
  poses: {
    bowing: formationMasterBowingPose,
    offering: formationMasterOfferingPose,
    pointing: formationMasterPointingPose,
    shouting: formationMasterShoutingPose,
    smiling: formationMasterSmilingPose,
  },
};
