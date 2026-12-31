import { CharacterEncounter } from '../../../../../types/character';
import { getRelTierFlag } from '../../../../../util/getRelTierFlag';
import {
  jiaohuaLinName,
  jiaohuaLinDominance,
  jiaohuaLinDomEncounters,
} from '../../jiaohuaLinFlags';
import {
  shenHendaCityName,
  shenHendaCityStreetName,
  linCompoundStudyName,
  mausoleumGateName,
} from '../../../../locations/locationNames';

const partnerFlag = getRelTierFlag(jiaohuaLinName, 'Partner');

export const serviceEncounter: CharacterEncounter = {
  id: 'jiaohuaLinService',
  condition: `${partnerFlag} == 1 && ${jiaohuaLinDomEncounters} >= 2 && ${jiaohuaLinDomEncounters} < 4`,

  locations: [mausoleumGateName, shenHendaCityName],
  event: [
    {
      kind: 'location',
      location: shenHendaCityStreetName,
    },
    {
      kind: 'text',
      text: `You are walking the upper city street past a row of shuttered apothecaries when Jiaohua falls into step beside you. Her golden hair is loose across her shoulders and she hooks her arm through yours, steering you off the main road and down a narrow side street toward the Lin compound gate.`,
    },
    {
      kind: 'location',
      location: linCompoundStudyName,
    },
    {
      kind: 'text',
      text: `The compound is quiet as you follow her past the inner courtyard and into a small study. Dark wood panels line the walls, and a single window lets in the courtyard light. A low table sits between two cushions with a tea service already set, the pot steaming on a warming stone.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'smiling',
      text: `The door clicks shut behind you. Jiaohua takes the cushion on the far side of the table and nods toward the pot. "Pour for us, {forename}." She watches you with a small smile.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Serve her first.`,
          children: [
            {
              kind: 'text',
              text: `You fill her cup before your own, tilting the pot with both hands. The tea steams pale gold into the porcelain. She watches you set her cup in front of her and then pour your own, and the corner of her mouth shifts by a fraction.`,
            },
            {
              kind: 'approval',
              character: jiaohuaLinName,
              amount: '1',
            },
          ],
        },
        {
          text: `Pour your cup first and make her wait.`,
          children: [
            {
              kind: 'text',
              text: `You fill your own cup first, drink, and set it down before reaching for hers. She watches you swallow with her hands folded in her lap, her lips parted. You pour her cup and slide it across the table, close enough that she has to lean forward to reach it.`,
            },
          ],
        },
      ],
    },
    { kind: 'pose', character: jiaohuaLinName, pose: 'thoughtful' },
    {
      kind: 'text',
      text: `She lifts her cup, breathes across the surface, and drinks. The porcelain clicks against the table when she sets it down. Her fingers rest beside the cup, motionless.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'sensuous',
      text: `"Come sit here." She pats the cushion beside her. "I want you closer."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Obey and sit beside her.`,
          children: [
            {
              kind: 'text',
              text: `You rise and cross to her side, the table to your left now and the window to your right. Your knee settles against hers when you sit, the sandalwood scent of her hair reaching you with each breath.`,
            },
          ],
        },
        {
          text: `"Why?"`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"Because I would like you to." She smiles across the table, one hand patting the cushion beside her again. "Humour me, {forename}."`,
            },
            {
              kind: 'text',
              text: `You move to the cushion beside her, still warm where her hand rested a moment ago, and she pulls her hand back as you sit, leaving less than a handspan between your shoulders.`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: `The courtyard outside is empty and the corridor beyond the door is silent. She turns toward you, and her fingers rise to your collar where the fabric folds across your chest. She straightens the crease with a slow pull, smoothing the cloth flat.`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${jiaohuaLinDominance} >= 2`,
          children: [
            { kind: 'pose', character: jiaohuaLinName, pose: 'blushing' },
            {
              kind: 'text',
              text: `Her hand slides from your collar to your chest and rests there, palm flat over your heartbeat. She leans in until her lips brush your jaw, then traces a line from your jaw to the corner of your mouth, her breath hot against your skin.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smug',
              text: `"I could get used to this, {forename}. You, pouring my tea. Sitting where I put you." Her voice is warm and low. "It suits you. Tell me it suits you."`,
            },
            { kind: 'pose', character: jiaohuaLinName, pose: 'flushed' },
            {
              kind: 'text',
              text: `She turns her face and presses her lips to the corner of your mouth. Her hand stays on your chest, fingers spread, and she pulls back just far enough to look at you.`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: `Her fingers slow against your collar. She smooths the fabric once, twice, her touch careful and deliberate. A strand of golden hair falls loose across her cheek, and she tucks it back without looking away from you.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'laughing',
              text: `"You keep pushing back, and you keep showing up." She laughs, warm and wondering. "What am I supposed to do with you, {forename}?"`,
            },
            { kind: 'pose', character: jiaohuaLinName, pose: 'thoughtful' },
            {
              kind: 'text',
              text: `She searches your face in the window light that falls across her from the side, her hand still at your collar, fingers resting against the fold of the fabric.`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Let her do what she wants.`,
          children: [
            {
              kind: 'text',
              text: `You do not move. Her fingers find the last crease in your collar and smooth it flat, then slide up to the side of your neck. Her thumb settles in the hollow of your throat, and she tips your head back. Her lips find the corner of your mouth, slow and deliberate, and stay. Her other hand rises to your chest and presses there, holding you in place.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'sensuous',
              text: `She pulls back just far enough to speak against your mouth. "You poured my tea. You sat where I told you. You held still when I touched you." Her thumb traces down your throat. "Good {boy/girl}. You understand what this is now, don't you, {forename}."`,
            },
            {
              kind: 'approval',
              character: jiaohuaLinName,
              amount: '1',
            },
            {
              kind: 'text',
              text: `The tea goes cold a second time as the courtyard light shifts from gold to grey across the floor. Her hand stays on your chest until she draws back, her thumb tracing the line of your collarbone before she lets go.`,
            },
            {
              kind: 'flag',
              flag: jiaohuaLinDominance,
              value: `${jiaohuaLinDominance} + 1`,
              global: true,
            },
            {
              kind: 'flag',
              flag: jiaohuaLinDomEncounters,
              value: `${jiaohuaLinDomEncounters} + 1`,
              global: true,
            },
          ],
        },
        {
          text: `Catch her wrist and take control.`,
          children: [
            { kind: 'pose', character: jiaohuaLinName, pose: 'startled' },
            {
              kind: 'text',
              text: `You catch her wrist at your collar and hold it. She pulls once and you do not let go. You turn her hand over, press your thumb into her palm, and fold her fingers closed around it. Then you lean in and kiss the inside of her wrist where the skin is thin and her pulse beats fast enough that you can feel it against your lips.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'blushing',
              text: `Her breath stutters. She stares at her wrist in your hands, then up at your face. "That is not fair, {forename}." Her free hand rises to her own throat, fingers pressing against the flush spreading above her collar. "Pour me another cup before you leave. I need a moment."`,
            },
            {
              kind: 'flag',
              flag: jiaohuaLinDomEncounters,
              value: `${jiaohuaLinDomEncounters} + 1`,
              global: true,
            },
          ],
        },
      ],
    },
  ],
};
