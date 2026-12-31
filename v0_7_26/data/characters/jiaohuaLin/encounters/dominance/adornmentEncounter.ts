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
  linGardenTerraceName,
  mausoleumGateName,
} from '../../../../locations/locationNames';

const partnerFlag = getRelTierFlag(jiaohuaLinName, 'Partner');

export const adornmentEncounter: CharacterEncounter = {
  id: 'jiaohuaLinAdornment',
  condition: `${partnerFlag} == 1 && ${jiaohuaLinDomEncounters} >= 2 && ${jiaohuaLinDomEncounters} < 4`,

  locations: [mausoleumGateName, shenHendaCityName],
  event: [
    {
      kind: 'location',
      location: shenHendaCityStreetName,
    },
    {
      kind: 'text',
      text: `You are walking the upper city street when Jiaohua catches your elbow from behind. She has a small lacquered box tucked under her arm and she pulls you off the main road, through the Lin compound gate, and along a flagstone path until the noise of the street fades behind the walls.`,
    },
    {
      kind: 'location',
      location: linGardenTerraceName,
    },
    {
      kind: 'text',
      text: `She sits you down on the stone bench beneath the wisteria trellis. Purple blossoms hang thick overhead, and the compound garden is quiet around you. She settles beside you and balances the lacquered box on her knee.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'offering',
      text: `She opens the box on her knee. Inside, resting on dark silk, is a jade collar pin carved with the Lin family crest. "I had this made for you."`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${jiaohuaLinDominance} >= 2`,
          children: [
            {
              kind: 'text',
              text: `She lifts the pin and reaches for your collar, her fingers pulling the fabric taut at your throat. She slides the jade through the cloth, the pin cool against your skin where it settles above your collarbone.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"There." She smooths the collar flat around the pin, her palm resting against your chest. "Now everyone who sees you will know whose you are."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: `She holds the pin out to you. You take it and she reaches for your collar, her fingers finding the fold of the fabric. She slides the jade through the cloth, her touch careful, and settles it above your collarbone.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"I thought you might wear it." She smooths the collar flat around the pin, her fingers lingering on the jade. "If you like."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'thoughtful',
      text: `"The jade is keyed to my qi. I will always know where you are when you wear it." Her fingers drift from the pin to the base of your throat. "I want you wearing it, {forename}."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Then I will wear it."`,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'sensuous',
              text: `Her fingers press the pin flat against your collarbone. "Good {boy/girl}." She leans in and presses her lips to the jade, her mouth warm through the stone against your skin. "Do not take it off."`,
            },
            {
              kind: 'approval',
              character: jiaohuaLinName,
              amount: '1',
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
          text: `Unpin it from your collar and pin it on hers.`,
          children: [
            {
              kind: 'text',
              text: `You pull the pin free from your collar and lean forward. She goes still as you slide the jade through the fold of her robe at the hollow of her throat, your fingers pressing against the skin beneath the fabric. The Lin crest settles against her collarbone, her own family's mark pinned where you put it.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'blushing',
              text: `Her hand rises to the pin at her throat. Her fingers close around the jade and her thumb traces the Lin crest through the fabric. "This was supposed to be for you, {forename}." Her grip tightens on the pin, pressing it flat against her skin.`,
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
