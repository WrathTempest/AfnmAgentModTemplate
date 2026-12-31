import { EnemyCharacterDefinition } from '../../../../types/character';
import { nineMountainSectName } from '../../../locations/locationNames';
import { cloudTalismanII } from '../../../items/talisman/cloudTalisman';
import { windCutter } from '../../../techniques/cloud/1/windCutter';
import { bladeOfFirstMountainPlus } from '../../../items/artefacts/bladeOfFirstMountain';
import { createAttackEncounter } from '../utils/createAttackEncounter';
import { shiaoGianGoToShenHenda, shiaoGianIILateFlee, shiaoGianName } from '../shiaoGianFlags';
import { luGianName } from '../../characterNames';
import { windWall } from '../../../techniques/cloud/1/windWall';
import { gatherClouds } from '../../../techniques/cloud/1/gatherClouds';
import { lightningStrike } from '../../../techniques/cloud/1/lightningStrike';
import { galeShroud } from '../../../techniques/cloud/2/galeShroud';

export const shiaoGian2LateFlee: EnemyCharacterDefinition = {
  kind: 'enemy',
  condition: shiaoGianIILateFlee,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  stats: [
    {
      condition: '1',
      stats: {
        difficulty: 'medium',
        battleLength: 'medium',
        stances: [
          {
            name: 'attack1',
            techniques: [gatherClouds, windWall, gatherClouds, windCutter],
          },
          {
            name: 'attack2',
            techniques: [gatherClouds, galeShroud, lightningStrike, lightningStrike],
          },
        ],
        stanceRotation: [
          {
            kind: 'single',
            stance: 'attack1',
          },
          {
            kind: 'single',
            stance: 'attack2',
          },
        ],
        rotationOverrides: [],
        drops: [],
        talismans: [{ name: cloudTalismanII.name }],
        artefacts: [{ name: bladeOfFirstMountainPlus.name }],
      },
    },
  ],
  attackEvent: [createAttackEncounter('meridianOpening', 'Late')],
  breakthroughEncounter: {
    // A direct attack can defeat him before Lu Gian takes him to Shen Henda.
    allowWhenBeaten: true,
    id: 'shiaoGianBully',
    cooldown: { min: 1, max: 3 },
    condition: 'hp >= maxhp * 0.5',
    event: [
      {
        kind: 'text',
        text: "You're simply minding your own business when a sneering voice comes from behind you. You turn to find Shiao Gian standing there, his hair a mess and his eyes bloodshot and wild.",
      },
      {
        kind: 'rankReactiveDialogue',
        playerBelow: [
          {
            kind: 'speech',
            character: shiaoGianName,
            pose: 'startled',
            text: `"Y-You. How!? How are you breaking through so fast! It's not right! It's unnatural! You must be a demon, a fiend, something wearing the skin of a person but a beast beneath. I have to stop you. I must!"`,
          },
        ],
        playerEqual: [
          {
            kind: 'speech',
            character: shiaoGianName,
            pose: 'smug',
            text: `"You keep climbing and still cannot leave me behind. Good. That means I can still reach you before the sect starts pretending you are untouchable. Stand there and watch me tear the next step out from under you."`,
          },
        ],
        playerAbove: [
          {
            kind: 'speech',
            character: shiaoGianName,
            pose: 'angry',
            text: `"You climbed above me, and now every room turns toward you before it sees me. Do you know what that makes me? The person you had to step over. I will drag you back down until they remember my name."`,
          },
        ],
      },
      {
        kind: 'fightCharacter',
        character: shiaoGianName,
        victory: [
          {
            kind: 'text',
            text: `His strikes are weak, his techniques unfocused. Pitifully so. Something about your advancement has rattled him to the point of a breakdown. It takes barely any effort for you to beat him down, sending him collapsing to the ground, gasping heavily.`,
          },
        ],
        defeat: [
          {
            kind: 'text',
            text: `His strikes are weak, his techniques unfocused. Yet, something about them makes you pity him, and you allow him the victory. Yet, the moment before he would stand victorious, he collapses to the ground, gasping heavily.`,
          },
        ],
      },
      {
        kind: 'markBeatCharacter',
        character: shiaoGianName,
      },
      {
        kind: 'speech',
        character: shiaoGianName,
        pose: 'afraid',
        text: `"No no no no no no... This can't be! It can't!" He struggles to push himself back to his feet, but merely ends up convulsing back on the ground instead.`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `Help him up`,
            children: [
              {
                kind: 'text',
                text: `Despite all his torments, you can't help but pity the broken man before you. Stepping forward, you go to help him to his feet.`,
              },
              {
                kind: 'speech',
                character: shiaoGianName,
                pose: 'afraid',
                text: `"D-Don't touch me!" He yelps, flinching away from your hand, before scrabbling to pull something from his robe. An item that glints in the light.`,
              },
            ],
          },
          {
            text: 'Beat him while he is down',
            children: [
              {
                kind: 'text',
                text: `He has tormented you for long enough. Despite the consequences, you decide it is time he faced some justice for his actions. Stepping forward, you raise your hand up high, a fierce glee blooming within you at the position of power you hold over him.`,
              },
              {
                kind: 'speech',
                character: shiaoGianName,
                pose: 'afraid',
                text: `"W-Wait, what are you doing!?" He says, eyes widening in horror. "Please, no!"`,
              },
            ],
          },
          {
            text: 'Leave him',
            children: [
              {
                kind: 'text',
                text: `Despite all his torments, you can't help but pity the broken man before you. He lies there, truly defeated. No longer worth your attention or time. You turn to leave.`,
              },
              {
                kind: 'speech',
                character: shiaoGianName,
                pose: 'shouting',
                text: `"Don't you walk away from me!" Shiao Gian cries, and you feel the rush of wind that proceeds a technique. Spinning back around, you ready yourself.`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: 'Suddenly, something slams down between you. A flying sword, embedding itself deep into the ground. Then, a figure wrapped in lightning lands beside it, arms outstretched.',
      },
      {
        kind: 'setMultiCharacter',
        left: [luGianName],
        right: [shiaoGianName],
      },
      {
        kind: 'speech',
        character: luGianName,
        pose: 'shouting',
        text: `"That's enough! You continue this any further and you <i>both</i> will receive the punishment of the sect." Lu Gian says. Raising his hand, he unleashes a gale that pushes you back a step, and slams Shiao Gian back down into the ground.`,
      },
      {
        kind: 'speech',
        character: shiaoGianName,
        pose: 'afraid',
        text: `"Brother, I..." He gasps.`,
      },
      {
        kind: 'speech',
        character: luGianName,
        pose: 'shouting',
        text: `"Silence! You've humiliated the family enough with this pointless feud. You have been summoned home. In fact, I have been ordered to take you back myself."`,
      },
      {
        kind: 'speech',
        character: shiaoGianName,
        pose: 'startled',
        text: `"I didn't-."`,
      },
      {
        kind: 'speech',
        character: luGianName,
        pose: 'shouting',
        text: `"Silence!" Lu Gian's words are punctuated by another blast of wind that sends Shiao Gian down to the hard floor. Turning to you, he narrows his eyes. "I expect this to be the end of it, am I understood?"`,
      },
      {
        kind: 'flag',
        flag: shiaoGianGoToShenHenda,
        value: '1',
        global: true,
      },
      {
        kind: 'updateCharacterDefinition',
        character: shiaoGianName,
      },
      {
        kind: 'analytics',
        type: 'progression',
        eventName: 'shiaoGianFleeToShenHenda',
      },
      {
        kind: 'text',
        text: "Then he grabs Shiao Gian's unresisting form, shoves him onto his flying sword, and shoots away.",
      },
      {
        kind: 'clearCharacter',
      },
    ],
  },
  encounters: [],
  locations: [
    {
      kind: 'static',
      condition: '1',
      location: nineMountainSectName,
    },
  ],
};
