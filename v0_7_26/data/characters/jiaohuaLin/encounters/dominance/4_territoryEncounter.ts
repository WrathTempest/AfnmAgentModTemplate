import { CharacterEncounter } from '../../../../../types/character';
import { getRelTierFlag } from '../../../../../util/getRelTierFlag';
import {
  jiaohuaLinName,
  jiaohuaLinDominance,
  jiaohuaLinDomEncounters,
} from '../../jiaohuaLinFlags';
import { tombOfLuBuLinName, tombCorridorName } from '../../../../locations/locationNames';
import { genericMaleCultivator2 } from '../../../genericMaleCultivator2';

const partnerFlag = getRelTierFlag(jiaohuaLinName, 'Partner');

export const territoryEncounter: CharacterEncounter = {
  id: 'jiaohuaLinTerritory',
  condition: `${partnerFlag} == 1 && ${jiaohuaLinDomEncounters} >= 2 && ${jiaohuaLinDomEncounters} < 4`,

  locations: [tombOfLuBuLinName],
  event: [
    {
      kind: 'location',
      location: tombCorridorName,
    },
    {
      kind: 'text',
      text: `A researcher in faded grey robes catches you at a corridor junction. He has a bundle of loose notes under one arm and ink stains on three fingers, and he falls into step beside you before you can wave him off.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator2.name,
      text: `"You have been running the deeper Mystical Regions, yes? The ones closer to the core. I have been studying the readings my team pulled from the corridors afterward and something does not add up. Did you notice anything unusual in there?"`,
    },
    {
      kind: 'text',
      text: `You draw breath to answer. A hand lands on your shoulder from behind, fingers settling into the muscle with a weight that pins you mid-step. The scent of sandalwood and formation ink reaches you a half-second before Jiaohua's voice does.`,
    },
    {
      kind: 'speech',
      character: jiaohuaLinName,
      pose: 'thoughtful',
      text: `"Oh, I can answer that. The readings spike because the deeper regions destabilize the corridors when they close." She speaks past your ear, close enough that her breath shifts the hair at your temple. "I have the full survey notes. I can have a copy sent to you if you like."`,
    },
    {
      kind: 'text',
      text: `The researcher's gaze drops to her hand on your shoulder. He looks at you, then at her, then back at you.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Let her speak for you again.`,
          children: [
            {
              kind: 'text',
              text: `You say nothing. The researcher's eyebrows lift a fraction, and his mouth opens and shuts once. His eyes flick to her hand on your shoulder before he nods. Jiaohua's thumb presses once against the muscle of your shoulder.`,
            },
            {
              kind: 'approval',
              character: jiaohuaLinName,
              amount: '1',
            },
          ],
        },
        {
          text: `Correct her in front of the researcher.`,
          children: [
            {
              kind: 'text',
              text: `You answer him yourself. The researcher nods and scribbles a note. Jiaohua's fingers tighten on your shoulder for one beat, then her thumb shifts against the base of your neck, pressing down until you feel the edge of her nail through the fabric.`,
            },
          ],
        },
      ],
    },
    { kind: 'pose', character: jiaohuaLinName, pose: 'smiling' },
    {
      kind: 'text',
      text: `The researcher bows, thanks you both, tucks his notes tighter under his arm, and walks away down the corridor. His sandals scuff the stone until he rounds the corner and the sound fades.`,
    },
    {
      kind: 'text',
      text: `Her hand stays on your shoulder in the quiet corridor, each fingertip a separate point of warmth through your robe. Three seconds pass before she lifts her hand and steps around to face you.`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${jiaohuaLinDominance} >= 2`,
          children: [
            { kind: 'pose', character: jiaohuaLinName, pose: 'smug' },
            {
              kind: 'text',
              text: `She sets a hand on each of your shoulders and turns you square to her. Two fingers find the underside of your chin and tip your face up. Her eyes move across your face, lingering at your mouth before rising to meet yours.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smug',
              text: `"You are getting used to this, aren't you." A smile pulls at the corner of her mouth.`,
            },
            {
              kind: 'text',
              text: `Her thumb comes to rest at the corner of your jaw. The lantern light catches the gold in her hair and throws her shadow across the stone behind you.`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            { kind: 'pose', character: jiaohuaLinName, pose: 'thoughtful' },
            {
              kind: 'text',
              text: `She reaches toward your chin, fingers rising slow before they stop and fold against the collar of her own robe, pressing the fabric flat at the hollow of her throat.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'worried',
              text: `"I need to know where I stand with you, {forename}." The corner of her mouth lifts, but her hand stays pressed against her collar.`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I'm yours."`,
          children: [
            { kind: 'pose', character: jiaohuaLinName, pose: 'serious' },
            {
              kind: 'text',
              text: `Jiaohua's chin dips once. The tightness around her mouth loosens by a degree.`,
            },
          ],
        },
        {
          text: `Let the silence pull her toward you.`,
          children: [
            {
              kind: 'text',
              text: `You let the silence hold. Her breathing changes, a shallow catch at the top of each inhale. Her chin lifts, and her gaze moves across your face, searching.`,
            },
          ],
        },
      ],
    },
    { kind: 'pose', character: jiaohuaLinName, pose: 'blushing' },
    {
      kind: 'text',
      text: `She reaches for your chin again. This time her hand rises all the way, fingertips brushing the underside of your jaw, and stops there.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Let her.`,
          children: [
            {
              kind: 'text',
              text: `You hold still. Her fingertips settle under your jaw, and her thumb drags slow across your lower lip. Your pulse beats against her fingers. She tilts your face up and leans in close enough that you can feel her breath on your mouth. She stays there, not closing the distance, her eyes half-shut and fixed on your lips.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'sensuous',
              text: `"Good {boy/girl}." The word is soft, barely above a whisper. She lets her thumb rest against the corner of your mouth for one more breath before she lowers her hand and steps back. "I will see you soon, {forename}. You know where to find me."`,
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
          text: `Catch her wrist before she reaches you.`,
          children: [
            { kind: 'pose', character: jiaohuaLinName, pose: 'startled' },
            {
              kind: 'text',
              text: `Your hand closes around her wrist before her fingers reach your chin. Her pulse hammers against your grip, fast and hard. You pull her hand down and step in, close enough that your chest nearly touches hers. She stares up at you.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'flushed',
              text: `Her breath comes short and shallow. You lift her wrist to your mouth and press your lips to the inside, where the pulse beats hardest. Her fingers curl. "One of these days you are not going to let go, {forename}." Her voice drops to a whisper. "I want to know what happens then."`,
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
