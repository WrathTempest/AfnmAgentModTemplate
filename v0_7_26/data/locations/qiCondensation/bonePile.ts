import bonePileSceneImage from '../../../assets/locations/isometric/bonePile.jpg';
import { GameLocation } from '../../../types/location';
import { bonePileName } from '../locationNames';
import { bonePileAltar } from './bonePileAltar';
import { bonePileAltarUnlocked, fallenSoulflameRetrieved } from '../../flags/eventFlags';

import icon from '../../../assets/locations/icon/bonePile.png';
import bg from '../../../assets/locations/bg/bonePile.png';
import { empoweredGuimancer } from '../../monsters/qiCondensation/empoweredGuimancer';
import { enhancedShougezhe, shougezhe } from '../../monsters/qiCondensation/shougezhe';
import { alpha, alphaPlus } from '../../../util/alphaBuff';
import { shimmeringBlooddrop } from '../../items/trophies/shimmeringBlooddrop';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { flameOfTheFallen } from '../../quests/flameOfTheFallen';
import { lingxiSpookedEvent } from '../../encounters/rareCharacterInteractions';
import { ghoulShardConfig } from '../../soulShardDelve/ghoulShard';

const bonePileBattleComplete = 'bonePileBattleComplete';
export const bonePile: GameLocation = {
  locationArt: bonePileSceneImage,
  name: bonePileName,
  battleArena: 'boneCanopy',
  description:
    'The decayed remains of executed criminals line the bottom of the Sinners Pit, the echoes of their furious qi lashing out at any who disturb their domain. The cultivators that brave its dark depths in search of treasure rarely return, but the rewards those that do bring entices ever more into the darkness.',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  image: bg,
  icon: icon,
  screenEffect: 'smoke',
  music: 'Crypt',
  ambience: 'Crypt',
  size: 'small',
  position: { x: -1519, y: -1144 },
  unlocks: [
    {
      location: bonePileAltar,
      condition: bonePileAltarUnlocked,
      distance: 3,
    },
  ],
  buildings: [
    {
      kind: 'soulShardDelve',
      delveKey: ghoulShardConfig.key,
      condition: '1',
      position: { x: 0.6, y: 0.71 },
    },
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: empoweredGuimancer,
      intro: [
        {
          kind: 'text',
          text: 'The oppressive wrongness of the bottom of the Sinners Pit suddenly shifts into a more distinct sensation of threat. Then, a figure floats around a broken crypt into view. Around it floats tattered remains of souls, leaking corrupt qi into the air, seemingly manipulated by the creature into distorted shapes. And its eyes, blazing with power, are focused on you.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: shougezhe,
      intro: [
        {
          kind: 'text',
          text: "A sudden shift in the air is the only warning you get before something flashes out towards you, missing you by a hair's width. Then, out of the gloom, floats a humanoid figure of billowing rags and flowing qi. Its eyes blaze with a horrifying hatred as it looks at you, into you, seeing your soul and despising its existence.",
        },
      ],
    },
  ],
  events: [
    lingxiSpookedEvent,
    {
      rarity: 'incandescent',
      condition: `${bonePileBattleComplete} == 0`,
      event: [
        {
          kind: 'text',
          text: 'You are navigating through the strange depths of the Bone Pile at the base of the Sinners Pit, when suddenly something catches your attention. A pulse of qi, more powerful than anything you have yet experienced here. It thrums in your veins, a siren call that you cannot ignore. With growing haste, your feet carrying through the broken remains in the dark, until you find yourself standing before the source.',
        },
        {
          kind: 'text',
          text: "The corpse of a half rotted cultivator floats in the center of a cavern, swollen with qi that threatens to burst it apart. As you watch, more of the cultivator's body transmutes into pure, glowing power, a process that will consume it entirely within minutes. You step forward to claim some of this qi for yourself, when you hear a noise behind you. Turning, you see two figures racing down the corridor towards you. If you want to keep your prize, you will have to fight.",
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Flee the oncoming beasts',
              children: [
                {
                  kind: 'text',
                  text: 'Deciding the battle seems for too dangerous for the potential reward, you turn and dash away.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Attack',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(empoweredGuimancer), alpha(shougezhe)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The two beasts fall before your might. Quickly, you turn back to the corpse, only to find it almost entirely consumed by the transmutation process. All that remains is a blazing ball of qi, surrounding a pulsing crimson droplet. You reach out to touch that last remaining piece.',
                    },
                    {
                      kind: 'text',
                      text: 'As your fingers brush its surface, an almighty surge of tingling power explodes into you, locking your muscles into an agonized rictus. Then, in barely a moment, it is over. Stumbling, you barely manage to catch the droplet as it falls from the air, the blaze lighting vanishing and plunging you back into the gloom.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + getBreakthroughQi('qiCondensation', 'Late'),
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: shimmeringBlooddrop.name,
                      },
                      amount: '1',
                    },
                    {
                      kind: 'flag',
                      flag: bonePileBattleComplete,
                      value: '1',
                      global: true,
                    },
                    {
                      kind: 'analytics',
                      type: 'progression',
                      eventName: 'bonePileBattleComplete',
                    },
                    {
                      kind: 'text',
                      text: 'Placing the trophy into your spatial ring, you stand and leave the cavern behind, the oppressive darkness closing back in around you.',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'The two beasts are too much for you to handle. You are forced to retreat, nursing your wounds as you disappear back into the oppressive darkness.',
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
      ],
    },
    {
      rarity: 'transcendent',
      condition: `${bonePileAltarUnlocked} == 0 && realm <= coreFormation`,
      event: [
        {
          kind: 'text',
          text: 'Deeper in the Bone Pile, you come across a concealed passage between the stacked remains. The opening is narrow, barely wide enough for a person to squeeze through, and the bones lining it are ancient, worn smooth by time. Beyond, you sense a faint warmth, out of place in this cold ossuary.',
        },
        {
          kind: 'text',
          text: 'You turn sideways and edge into the passage, the bones pressing close on either side. The warmth grows stronger as you push deeper, and you feel a strange energy pulsing through the ancient remains around you. With a final push, you emerge into a small chamber.',
        },
        {
          kind: 'text',
          text: 'The chamber is small but striking. At its center sits a stone altar, unadorned and ancient, and upon it burns a pale flame with no fuel. The fire casts dancing shadows across the walls of bone, and the air itself seems to shimmer with energy. The flame calls to you, pulling at something deep within your core.',
        },
        {
          kind: 'text',
          text: 'As you approach, the flame flares brighter, and you sense the presence of something guarding this place. The dead about you begin to stir, rattling against each other in the darkness beyond the chamber. The ancient cultivators interred here did not rest easily, and they do not take kindly to the living disturbing their final slumber.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Retreat and leave the flame burning',
              children: [
                {
                  kind: 'text',
                  text: 'You decide the guardian is too powerful and retreat from the chamber, leaving the mysterious flame to burn on alone.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Press on to the altar',
              children: [
                {
                  kind: 'combat',
                  enemies: [enhancedShougezhe],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The spirit falls, its form dissolving into wisps of pale energy that scatter and fade. The flame on the altar pulses once, twice, then settles into a steady burn. The path to the altar is clear.',
                    },
                    {
                      kind: 'text',
                      text: 'As you sit upon the altar, you sense your mind falling inward, focusing on the qi within you. At any point, you can use its energy to challenge your inner self, and compress your core even further.',
                    },
                    {
                      kind: 'flag',
                      flag: bonePileAltarUnlocked,
                      value: '1',
                      global: true,
                    },
                    {
                      kind: 'analytics',
                      type: 'progression',
                      eventName: 'bonePileAltarCompleted',
                    },
                    {
                      kind: 'unlockLocation',
                      location: bonePileAltar.name,
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'The spirit is too powerful, its hatred for the living driving it beyond its own limits. You are forced to retreat, nursing your wounds as you flee the chamber.',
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
      ],
    },
    {
      rarity: 'transcendent',
      condition: `${fallenSoulflameRetrieved} == 0`,
      pity: true,
      event: [
        {
          kind: 'text',
          text: 'You are navigating through the strange depths of the Bone Pile at the base of the Sinners Pit, when suddenly something catches your attention. A blazing surge of qi, flickering at the edge of your perception like a flame. A crafting flame, you realize, one that must have been lost for eons to be found in this dank place. With growing haste, your feet carry through the broken remains in the dark, until you find yourself standing before the source.',
        },
        {
          kind: 'text',
          text: 'A strange cage sits at the center of a large cavern, raised up open a stone dais. Within it flickers a ghostly flame, the source of the power that drew you to this point. What is less inviting, however, is the ring of corpses around the cage, each lying broken and twisted, arms outstretched in a longing that has persisted even after their death. And above them all floats a monstrous spectral figure, eyes blazing with a hatred for all living things. It seems the flame is not the only thing you will have to face to claim your prize.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Leave the room',
              children: [
                {
                  kind: 'text',
                  text: 'Deciding the battle seems for too dangerous for the potential reward, you turn and slink away back into the dark.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Attack',
              children: [
                {
                  kind: 'combat',
                  enemies: [alphaPlus(shougezhe)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The beast falls before your might, dissipating into nothingness with a scream that shakes dust from the stone walls. Then, the room is silent, lit only by the faint flickering of the flame before you.',
                    },
                    {
                      kind: 'text',
                      text: 'Slowly, carefully, you step forward to open the cage and claim your prize. Yet, as you do, an energy lashes out at you, flinging your fingers from the lock with a blast that rips a yelp from your throat. In the aftermath of the attack, glowing runes appear on the bands of the cage, incandescently brilliant in the gloom of the cavern. An ancient array, written in a dialect you are not familiar with. Evidently, retrieving the flame will not be so simple.',
                    },
                    {
                      kind: 'text',
                      text: 'Lifting the cage, however, seems to have no such protections. Moving swiftly, you stow it in your spatial ring. Maybe some research in the archives back in Shen Henda will give you an idea on how to break it open.',
                    },
                    {
                      kind: 'quest',
                      quest: flameOfTheFallen.name,
                    },
                    {
                      kind: 'flag',
                      flag: fallenSoulflameRetrieved,
                      value: '1',
                      global: true,
                    },
                    {
                      kind: 'analytics',
                      type: 'progression',
                      eventName: 'fallenSoulflameRetrieved',
                    },
                    {
                      kind: 'text',
                      text: 'With the precious prize taken, you stand and leave the cavern behind, the oppressive darkness closing back in around you.',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'The beast is too much for you to handle. You are forced to retreat, nursing your wounds as you disappear back into the oppressive darkness.',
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
      ],
    },
  ],
};
