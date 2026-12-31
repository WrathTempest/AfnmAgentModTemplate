import { CharacterRelationshipDefinition } from '../../../../types';
import { shenHendaCityName, linReceptionHallName } from '../../../locations/locationNames';
import { elderHao } from '../../elderHao';
import { genericLinElder } from '../../genericLinElder';
import { jiaohuaLinName } from '../jiaohuaLinFlags';

export const trueSibling: CharacterRelationshipDefinition = {
  requiredApproval: 5,
  relationshipCategory: 'Friendly',
  name: 'True Sibling',
  tooltip:
    'Jiaohua Lin considers you the most important person in her life, and treats you accordingly.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"Together, then. As always." She falls into step beside you, close enough that her shoulder brushes yours.`,
      },
    ],
    duration: 5,
    buff: {
      canStack: false,
      stats: {
        bloodBoost: {
          value: 17,
          scalesWithCharisma: true,
          stat: undefined,
        },
        blossomBoost: {
          value: 17,
          scalesWithCharisma: true,
          stat: undefined,
        },
        celestialBoost: {
          value: 17,
          scalesWithCharisma: true,
          stat: undefined,
        },
        cloudBoost: {
          value: 17,
          scalesWithCharisma: true,
          stat: undefined,
        },
        fistBoost: {
          value: 17,
          scalesWithCharisma: true,
          stat: undefined,
        },
        weaponBoost: {
          value: 17,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.21,
            scalesWithCharisma: true,
            stat: 'power',
          },
        },
      ],
      stacks: 1,
    },
    craftingBuff: {
      canStack: false,
      stats: {
        stabilityCostReduction: { value: 8, scalesWithCharisma: true, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    supportsJoiningParty: true,
    dissolveParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `She bumps her shoulder against yours. "I have a council briefing I cannot dodge. Save me something interesting for when I get back, {forename}."`,
      },
    ],
  },
  progressionEvent: {
    name: 'Key Authority',
    tooltip:
      'Jiaohua Lin needs you at a Lin family council session. She says your presence is not optional.',
    locationOverride: shenHendaCityName,
    event: [
      {
        kind: 'location',
        location: linReceptionHallName,
      },
      {
        kind: 'text',
        text: `Jiaohua meets you at the compound gate in formal robes buttoned to the throat. She takes your arm and steers you through the courtyard toward the eastern wing.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'stern',
        text: `"Elder Hao called a council session this morning. He wants control of the keys. All of them. Lin Keys, Ancient Relic Keys, everything." Her grip tightens on your arm as you round the corner past the servants' quarters. "If he gets his way, I cannot give you a key without six elders signing off on it first."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Why do you need me there?"`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'serious',
                text: `"Because Hao has never set foot inside a region. You have. When he tells the council the keys are being wasted, I need someone in the room who can tell them what those keys actually open."`,
              },
            ],
          },
          {
            text: `"How bad is it?"`,
            children: [
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'thoughtful',
                text: `"He has at least two elders already. He needs four." She glances sideways at you. "The remaining votes are undecided, and undecided means they can be swayed by whoever speaks last."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        text: `"I am going to ask you to speak. When I do, tell them what you have seen. The regions, the research, why my operation produces results." She stops at the doors and straightens your collar with one sharp tug. "Hao will try to talk over you. Let him. It is the <i>other</i> elders who will be listening."`,
      },
      {
        kind: 'text',
        text: `She pushes through a set of lacquered double doors into the eastern wing. The council chamber beyond is high-ceilinged, ancestral portraits lining the walls and a long table of dark wood running down the centre. Six Lin elders sit along one side, cups of tea untouched in front of them. Jiaohua leads you to the opposite end and pulls out her chair.`,
      },
      {
        kind: 'setMultiCharacter',
        left: [jiaohuaLinName, genericLinElder.name],
        right: [elderHao.name],
      },
      {
        kind: 'speech',
        character: elderHao.name,
        text: `Elder Hao's eyes settle on you the moment you sit down. "The Princess brought an outsider to a family vote. Noted." He opens a leather folder and removes a stack of tallied records. "The council has received four inheritance shards this season. The season before, seven. The season before that, twelve. The yield is declining."`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'serious',
        text: `"The yield is declining because the shallow regions have been mapped. The deeper regions require more complex keys, which require time to forge." She folds her hands on the table in front of her, mirroring Hao's posture exactly. "You know this, Elder."`,
      },
      {
        kind: 'speech',
        character: elderHao.name,
        pose: 'stern',
        text: `"What I know is that one person controls every key, every assignment, and every piece of inheritance that comes out of our family's tomb. One person. No review. No council approval." He closes the folder and turns to the other elders. "I propose centralised distribution. The council votes on who receives keys and when."`,
      },
      {
        kind: 'text',
        text: `Two elders nod, but the third is watching Jiaohua, and the remaining two sit with their hands flat on the table.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'serious',
        text: `Jiaohua pushes her chair back and stands. "Before the vote, I would ask the council to hear from the person who has actually used those keys. {forename} has entered more regions than anyone else working in that tomb." She gestures you forward. "Ask them what centralised scheduling would mean."`,
      },
      {
        kind: 'speech',
        character: elderHao.name,
        pose: 'stern',
        text: `Elder Hao's mouth thins. "This is a family matter."`,
      },
      {
        kind: 'speech',
        character: genericLinElder.name,
        pose: 'stern',
        text: `The elder who was watching Jiaohua leans forward. "Let them speak. We have heard your numbers, Hao. I would like to hear from someone who has been inside."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Every shard this house has received passed through the Princess's hands first. She gave me keys, I entered the regions, and her research team studied what I brought back."`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: elderHao.name,
        pose: 'stern',
        text: `"Distribution is precisely the issue. One person deciding who enters and when."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"The shallow regions are spent. What remains is deeper and harder. The Princess has twenty cultivators in that tomb transcribing formation fragments. She knows which regions still hold something worth a key. How many on this council have read a single one of those transcriptions?"`,
            children: [],
          },
        ],
      },
      {
        kind: 'text',
        text: `Hao opens his mouth. The elder beside him puts a hand on his arm.`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"The yield dropped because the easy finds are gone. Going deeper takes someone who understands what is in there. Give key authority to a council vote and every decision sits with people who have never set foot inside a region."`,
            children: [],
          },
        ],
      },
      {
        kind: 'text',
        text: `The elder who was watching Jiaohua taps a finger against the table, and two of the undecided elders lean toward each other.`,
      },
      {
        kind: 'speech',
        character: elderHao.name,
        pose: 'stern',
        text: `Hao's hands flatten on the table. "And who on this council could verify any of that?"`,
      },
      {
        kind: 'speech',
        character: genericLinElder.name,
        text: `The elder who spoke earlier sets down her cup. "The shard delivery records verify it, Hao. I have reviewed them. Every productive run traces back to the Princess's assignments."`,
      },
      {
        kind: 'text',
        text: `Hao's jaw works. The elder beside him folds her hands on the table.`,
      },
      {
        kind: 'speech',
        character: elderHao.name,
        text: `Elder Hao squares his folder on the table and lets the room wait. "Key distribution stays with the Princess. For now. The council will review next season."`,
      },
      { kind: 'clearCharacter' },
      {
        kind: 'text',
        text: `Jiaohua is already talking before the chamber doors close behind you. She hooks her arm through yours and pulls you down the corridor, her stride quick enough that a passing servant has to flatten against the wall.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'laughing',
        text: `"Did you see Hao's face?" She squeezes your arm, the grin wide enough to show teeth. "Three years I have been fighting him alone on that. Three years, {forename}."`,
      },
      {
        kind: 'text',
        text: `She steers you around a corner and down a side corridor, still holding your arm, still moving. A balcony opens onto the compound garden at the corridor's end. She stops at the railing and turns to face you, both hands on your shoulders. Her cheeks are flushed and her eyes are bright.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `"I owe you for today." Her thumbs press into your shoulders. "I do not say that often, and I mean it." She holds your gaze, warm and steady. "Whatever Hao tries next, you are going to be right beside me. Yes?"`,
      },
      {
        kind: 'progressRelationship',
        character: jiaohuaLinName,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `She releases your shoulders and leans against the railing beside you, her arm pressed warm against yours. "Now. Tell me everything Hao said before I arrived. I want to know exactly how worried he was."`,
      },
    ],
  },
};
