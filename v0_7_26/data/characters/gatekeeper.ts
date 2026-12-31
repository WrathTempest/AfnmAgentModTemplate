// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, adult man, dark hair, ridged helmet, lamellar armor, engraved cuirass, pointed shoulder armor, light gray inner robe, cross-collar, silver chest clasp, wide belt, round belt seal, armored forearms, split tabard, gray trousers, heavy boots, hands at waist, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, simple background, white background
import image from '../../assets/npc/shenHendaGuard.png';
import shenHendaGuardAngryPose from '../../assets/npc/shenHendaGuard-angry.png';
import shenHendaGuardBowingPose from '../../assets/npc/shenHendaGuard-bowing.png';
import shenHendaGuardExaminingPose from '../../assets/npc/shenHendaGuard-examining.png';
import shenHendaGuardOfferingPose from '../../assets/npc/shenHendaGuard-offering.png';
import shenHendaGuardPointingPose from '../../assets/npc/shenHendaGuard-pointing.png';
import shenHendaGuardShoutingPose from '../../assets/npc/shenHendaGuard-shouting.png';
import shenHendaGuardShruggingPose from '../../assets/npc/shenHendaGuard-shrugging.png';
import shenHendaGuardSmilingPose from '../../assets/npc/shenHendaGuard-smiling.png';
import shenHendaGuardStartledPose from '../../assets/npc/shenHendaGuard-startled.png';
import shenHendaGuardSternPose from '../../assets/npc/shenHendaGuard-stern.png';
import shenHendaGuardWearyPose from '../../assets/npc/shenHendaGuard-weary.png';
import shenHendaGuardWorriedPose from '../../assets/npc/shenHendaGuard-worried.png';
import portrait from '../../assets/npc/shenHendaGuardPortrait.png';
import offensiveImage from '../../assets/npc/shenHendaGuard-offensive.png';
import hitImage from '../../assets/npc/shenHendaGuard-hit.png';
import { Character } from '../../types/character';
import { metalShardTalismanIII } from '../items/talisman/metalShardTalisman';
import { gateOfSlaughterOpen } from '../locations/coreFormation/gateOfSlaughter';
import { gateOfSlaughterName, southernWasteEntranceName } from '../locations/locationNames';
import { createWeakpoint } from '../techniques/weapon/1/createWeakpoint';
import { forgeFleetingShield } from '../techniques/weapon/1/forgeFleetingShield';
import { hammerAnvil } from '../techniques/weapon/1/hammerAnvil';
import { forgeDancingDagger } from '../techniques/weapon/2/forgeDancingDagger';
import { forgeUnstableAutomaton } from '../techniques/weapon/2/forgeUnstableAutomaton';
import { igniteFurnace } from '../techniques/weapon/2/igniteFurnace';
import { spinGrinder } from '../techniques/weapon/2/spinGrinder';
import { endlessShattering } from '../techniques/weapon/3/endlessShattering';
import { fracturingHammer } from '../techniques/weapon/3/fracturingHammer';
import { replicateMaterials } from '../techniques/weapon/3/replicateMaterials';
import { forgeShardCannon } from '../techniques/weapon/4/forgeShardCannon';
import { forgeUnstableGuardian } from '../techniques/weapon/4/forgeUnstableGuardian';
import { reinforceWeaponry } from '../techniques/weapon/1/reinforceWeaponry';
import { gatekeeperName } from './characterNames';

export const gatekeeperMet = 'gatekeeperMet';

export const gatekeeper: Character = {
  gender: 'male',
  name: gatekeeperName,
  allegiance: undefined,
  bio: '.',
  condition: `${gatekeeperMet} == 1 && ${gateOfSlaughterOpen} == 0`,
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'coreFormation',
      realmProgress: 'Middle',
      stats: [
        {
          condition: '1',
          stats: {
            difficulty: 'medium',
            battleLength: 'long',
            isCharacter: true,
            stances: [
              {
                name: 'setup1',
                techniques: [
                  endlessShattering,
                  igniteFurnace,
                  forgeFleetingShield,
                  spinGrinder,
                  forgeUnstableAutomaton,
                  forgeUnstableGuardian,
                ],
              },
              {
                name: 'setup2',
                techniques: [
                  endlessShattering,
                  hammerAnvil,
                  replicateMaterials,
                  forgeDancingDagger,
                  forgeShardCannon,
                  fracturingHammer,
                ],
              },
              {
                name: 'attack',
                techniques: [
                  endlessShattering,
                  replicateMaterials,
                  forgeFleetingShield,
                  createWeakpoint,
                  reinforceWeaponry,
                  fracturingHammer,
                ],
              },
            ],
            stanceRotation: [
              {
                kind: 'single',
                stance: 'attack',
              },
            ],
            rotationOverrides: [
              {
                kind: 'single',
                condition: '1',
                stance: 'setup1',
              },
              {
                kind: 'single',
                condition: '1',
                stance: 'setup2',
              },
            ],
            drops: [],
            talismans: [metalShardTalismanIII],
          },
        },
      ],
      locations: [
        {
          condition: '1',
          kind: 'static',
          location: gateOfSlaughterName,
        },
      ],
      encounters: [],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'speech',
              character: gatekeeperName,
              pose: 'smiling',
              text: `"So, back to try your luck again? Show me that you have what it takes to face the wastes."`,
            },
            {
              kind: 'fightCharacter',
              character: gatekeeperName,
              restoreHpOnDefeat: true,
              victory: [
                {
                  kind: 'speech',
                  character: gatekeeperName,
                  pose: 'smiling',
                  text: `"Well, not all talk I see. Go on through, then. But be careful, the wastes are no place for the unprepared."`,
                },
                {
                  kind: 'analytics',
                  type: 'progression',
                  eventName: 'gatekeeperDefeated',
                },
                {
                  kind: 'flag',
                  flag: gateOfSlaughterOpen,
                  value: '1',
                  global: true,
                },
                {
                  kind: 'unlockLocation',
                  location: southernWasteEntranceName,
                },
              ],
              defeat: [
                {
                  kind: 'speech',
                  character: gatekeeperName,
                  text: `"You're not ready. Come back when you're stronger."`,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  portrait: portrait,
  image: image,
  poses: {
    angry: shenHendaGuardAngryPose,
    bowing: shenHendaGuardBowingPose,
    examining: shenHendaGuardExaminingPose,
    offering: shenHendaGuardOfferingPose,
    pointing: shenHendaGuardPointingPose,
    shouting: shenHendaGuardShoutingPose,
    shrugging: shenHendaGuardShruggingPose,
    smiling: shenHendaGuardSmilingPose,
    startled: shenHendaGuardStartledPose,
    stern: shenHendaGuardSternPose,
    weary: shenHendaGuardWearyPose,
    worried: shenHendaGuardWorriedPose,
  },
  hitImage: { image: hitImage, scale: 1.1058 },
  offensiveImage: { image: offensiveImage, scale: 1 },
  supportImage: { image: offensiveImage, scale: 1 },
  defensiveImage: { image: offensiveImage, scale: 1 },
  utilityImage: { image: offensiveImage, scale: 1 },
  aggressiveImage: { image: offensiveImage, scale: 1 },
};
