import { CharacterRelationshipDefinition } from '../../../../types';
import {
  shenHendaCityName,
  tombOfLuBuLinName,
  linCompoundStudyName,
} from '../../../locations/locationNames';
import {
  jiaohuaLinName,
  jiaohuaLinDominance,
  jiaohuaLinDomEncounters,
  jiaohuaLinPathSelected,
} from '../jiaohuaLinFlags';
import { jiaohuaLinSubTraits, jiaohuaLinDomTraits } from './dualCultivationTraits';
import { directionEncounter } from '../encounters/dominance/1_directionEncounter';
import { presentationEncounter } from '../encounters/dominance/2_presentationEncounter';
import { correctionEncounter } from '../encounters/dominance/3_correctionEncounter';
import { territoryEncounter } from '../encounters/dominance/4_territoryEncounter';
import { serviceEncounter } from '../encounters/dominance/5_serviceEncounter';
import { provisionEncounter } from '../encounters/dominance/provisionEncounter';
import { debriefEncounter } from '../encounters/dominance/debriefEncounter';
import { audienceEncounter } from '../encounters/dominance/audienceEncounter';
import { vigilEncounter } from '../encounters/dominance/vigilEncounter';
import { adornmentEncounter } from '../encounters/dominance/adornmentEncounter';

export const partner: CharacterRelationshipDefinition = {
  requiredApproval: 10,
  relationshipCategory: 'Intimate',
  name: 'Partner',
  tooltip: 'Jiaohua Lin considers you hers. The terms of that claim are still being negotiated.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `Jiaohua threads her arm through yours and steers you toward the road. "With me, {forename}."`,
      },
    ],
    duration: 'permanent',
    buff: {
      canStack: false,
      stats: {
        bloodBoost: { value: 21, scalesWithCharisma: true, stat: undefined },
        blossomBoost: { value: 21, scalesWithCharisma: true, stat: undefined },
        celestialBoost: { value: 21, scalesWithCharisma: true, stat: undefined },
        cloudBoost: { value: 21, scalesWithCharisma: true, stat: undefined },
        fistBoost: { value: 21, scalesWithCharisma: true, stat: undefined },
        weaponBoost: { value: 21, scalesWithCharisma: true, stat: undefined },
      },
      beforeTechniqueEffects: [{ kind: 'damage', amount: { value: 0.231, scalesWithCharisma: true, stat: 'power' } }],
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
    expeditionRole: {
      role: 'qiflow',
      rarity: 'resplendent',
    },
    dissolveParty: [
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'smiling',
        text: `She squeezes your arm once before letting go. "Find me when you are ready."`,
      },
    ],
  },
  progressionEvent: {
    name: 'The Shape of Us',
    tooltip:
      'Jiaohua Lin has asked to see you alone. She says it is time to settle things between you.',
    locationOverride: shenHendaCityName,
    requirement: {
      condition: `${jiaohuaLinDomEncounters} >= 4`,
      tooltip: 'Spend time with Jiaohua Lin in Shen Henda or the Tomb.',
      encounters: [
        directionEncounter,
        presentationEncounter,
        correctionEncounter,
        territoryEncounter,
        serviceEncounter,
        provisionEncounter,
        debriefEncounter,
        audienceEncounter,
        vigilEncounter,
        adornmentEncounter,
      ],
      encounterLocations: [shenHendaCityName, tombOfLuBuLinName],
      encounterCooldown: 1,
      progress: {
        current: (flags) => flags[jiaohuaLinDomEncounters] ?? 0,
        target: 4,
      },
    },
    event: [
      {
        kind: 'location',
        location: linCompoundStudyName,
      },
      {
        kind: 'text',
        text: `The formation-lanterns are turned low, blue-gold light pooling across dark wood and the polished surface of the desk. Two cups of wine sit beside an uncorked bottle, and the air is thick with sandalwood and the faint mineral bite of formation ink. A low couch is set beneath the window, silk cushions arranged at one end. Jiaohua stands beside it with her back to the door, golden hair loose across her shoulders, the long curls shifting when she turns her head.`,
      },
      {
        kind: 'speech',
        character: jiaohuaLinName,
        pose: 'sensuous',
        text: `"Close the door." She picks up one of the wine cups, takes a long sip, and sets it back on the desk. "Come here, {forename}."`,
      },
      {
        kind: 'text',
        text: `You close the door and cross the room. She meets you halfway, the scent of sandalwood and wine warm on the air between you. Fingers find the collar of your robe and straighten it, thumb smoothing the fabric flat against your collarbone. The hand slides higher, past the collar to the side of your neck, and her thumb settles against the hinge of your jaw.`,
      },
      {
        kind: 'conditional',
        branches: [
          {
            condition: `${jiaohuaLinDominance} >= 3`,
            children: [
              { kind: 'pose', character: jiaohuaLinName, pose: 'flushed' },
              {
                kind: 'text',
                text: `Her thumb tilts your face toward hers and you hold still, her gaze fixed on your face, bright and close in the lamplight.`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'smug',
                text: `"Good." She smiles. "Stay still, {forename}. Do not move until I tell you."`,
              },
              { kind: 'pose', character: jiaohuaLinName, pose: 'blushing' },
              {
                kind: 'text',
                text: `She pulls you toward her by the jaw and kisses you, the taste of dark plum and something dry at the finish on her lips, her other hand gripping the front of your robe. When she shifts angles her fingers tighten on your jaw.`,
              },
              {
                kind: 'text',
                text: `Her hand slides from your jaw to the back of your neck, fingers pressing into the muscle, drawing you closer until she pulls back just far enough to breathe, lips still brushing yours, her fingers threaded into your hair.`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'sensuous',
                text: `"You are mine, {forename}." Her hand tightens on the back of your neck. Her thumb presses at the side of your neck. "And I am yours." She holds there a breath. "I am going to take care of you properly tonight. I want you on that couch. I want you to hold still and trust me. Can you do that for me?"`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `Turn your head and press your mouth to the inside of her wrist (Yield to her)`,
                    children: [
                      {
                        kind: 'text',
                        text: `Her fingers curl into your hair and pull your head back until you are looking up at her, her pupils wide in the lamplight, lips parted, grip tightening.`,
                      },
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'flushed',
                        text: `"Again, {forename}." Her voice goes rough and quiet.`,
                      },
                      {
                        kind: 'text',
                        text: `She takes your hand and pulls you toward the couch beneath the window. Her free hand works the clasp at your collar, knuckles brushing the hollow of your throat, and the silk parts under her fingers. She pushes your shoulders down until you sit and follows you, her knees settling on either side of yours.`,
                      },
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'blushing',
                        text: `Her hands find the hem of your inner robe and she pulls the fabric up and over your head. "Good {boy/girl}. Hold still for me, {forename}."`,
                      },
                      {
                        kind: 'dualCultivation',
                        character: jiaohuaLinName,
                        success: [
                          {
                            kind: 'qi',
                            amount: 'maxqi * 0.4',
                          },
                          {
                            kind: 'approval',
                            character: jiaohuaLinName,
                            amount: '1',
                          },
                          {
                            kind: 'text',
                            text: `Her hands pin yours against the cushions, and the qi exchange follows the rhythm she builds, celestial heat flooding through your channels in long pulses that peak when she presses down. When the energy crests, her grip on your wrists tightens hard enough to leave marks, and the qi spills through both of you at once, gold and silver light flickering across your skin.`,
                          },
                        ],
                        failure: [
                          {
                            kind: 'text',
                            text: `The qi surges unevenly and you lose the thread. Her hand closes around your jaw, tilting your face toward hers.`,
                          },
                          {
                            kind: 'speech',
                            character: jiaohuaLinName,
                            pose: 'blushing',
                            text: `"Focus on me, {forename}." She adjusts her position over you. "We go again. You can do this."`,
                          },
                        ],
                        traits: jiaohuaLinSubTraits,
                      },
                      {
                        kind: 'selectRelationshipPath',
                        character: jiaohuaLinName,
                        path: 'sub',
                      },
                      {
                        kind: 'flag',
                        flag: jiaohuaLinPathSelected,
                        value: '1',
                        global: true,
                      },
                      {
                        kind: 'text',
                        text: `The formation-lanterns have burned low. Jiaohua's hair falls across your chest where she lies against you on the couch, her cheek warm against your shoulder, her fingers finding your hands in the dark and settling over them, still.`,
                      },
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'blushing',
                        text: `She reaches for the wine on the desk without lifting her head from your shoulder, stretching until her fingers close on the nearest cup. "Drink." She presses it into your hand. "There will be more of this, {forename}. You, here, right where I want you." She smiles against your skin. "I could get used to that."`,
                      },
                    ],
                  },
                  {
                    text: `Catch her wrist (Take control)`,
                    children: [
                      {
                        kind: 'text',
                        text: `Your hand closes around her wrist where it rests against your neck and her fingers go still, eyes snapping to yours.`,
                      },
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'startled',
                        text: `She laughs, sharp and startled. "Oh!" She looks down at your hand on her wrist, then back up. "That is not what I expected, {forename}."`,
                      },
                      {
                        kind: 'text',
                        text: `You pull her wrist down between you and step forward. She steps back until the edge of the desk presses against her hip, her free hand bracing flat on the surface behind her, sending the wine cups rattling.`,
                      },
                      { kind: 'pose', character: jiaohuaLinName, pose: 'blushing' },
                      {
                        kind: 'text',
                        text: `You kiss her with your hand at the back of her neck, golden hair tangling between your fingers as you press her against the desk edge. Her mouth opens under yours and her free hand grips the front of your robe.`,
                      },
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'blushing',
                        text: `She pulls back, breathing hard, her hip pressed against the desk. Her mouth curves. "All right, {forename}. All right."`,
                      },
                      {
                        kind: 'text',
                        text: `Your hands find the clasp at her collar and she holds still, chin lifting, while the silk parts under your fingers and falls from her shoulders to pool at her elbows, her skin warm under the lantern light.`,
                      },
                      {
                        kind: 'dualCultivation',
                        character: jiaohuaLinName,
                        success: [
                          {
                            kind: 'qi',
                            amount: 'maxqi * 0.4',
                          },
                          {
                            kind: 'approval',
                            character: jiaohuaLinName,
                            amount: '1',
                          },
                          {
                            kind: 'text',
                            text: `Her qi resists yours in fits and starts, celestial energy surging against your direction before yielding in uneven pulls. Her hands grip your shoulders and her breath goes ragged against your neck. When the surge breaks, her fingers dig into your skin and her back arches against the desk edge.`,
                          },
                        ],
                        failure: [
                          {
                            kind: 'text',
                            text: `Her qi fights yours hard, tangling the channels. She pulls her hands from your shoulders, flexing her fingers.`,
                          },
                          {
                            kind: 'speech',
                            character: jiaohuaLinName,
                            pose: 'blushing',
                            text: `"I am not used to this." She stops, takes a breath, and puts her hands back on your shoulders. "Again."`,
                          },
                        ],
                        traits: jiaohuaLinDomTraits,
                      },
                      {
                        kind: 'selectRelationshipPath',
                        character: jiaohuaLinName,
                        path: 'dom',
                      },
                      {
                        kind: 'flag',
                        flag: jiaohuaLinPathSelected,
                        value: '1',
                        global: true,
                      },
                      { kind: 'pose', character: jiaohuaLinName, pose: 'smiling' },
                      {
                        kind: 'text',
                        text: `The formation-lanterns have burned low. Jiaohua leans against the desk beside you, her robe pulled loose across her shoulders, her hair disheveled and her cheeks flushed.`,
                      },
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'blushing',
                        text: `"I had this whole evening planned, {forename}." She reaches for the wine and pours for both of you, her hand still unsteady on the bottle. "You just threw all of it out the window." Her eyes are bright and she is grinning. "Do that again sometime."`,
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            condition: '1',
            children: [
              { kind: 'pose', character: jiaohuaLinName, pose: 'startled' },
              {
                kind: 'text',
                text: `Your hand comes up and catches her wrist before her thumb closes on your jaw. Her pulse kicks against your grip, quick and hard, and her arm goes rigid.`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'laughing',
                text: `She laughs, short and breathless. "Every time, {forename}." She looks down at your hand on her wrist. "Every single time."`,
              },
              { kind: 'pose', character: jiaohuaLinName, pose: 'startled' },
              {
                kind: 'text',
                text: `You pull. She stumbles forward a half-step, close enough that her breath catches warm against your collarbone and the gold of her hair falls across your chest. Her free hand braces against your robe, fingers curling into the fabric.`,
              },
              { kind: 'pose', character: jiaohuaLinName, pose: 'blushing' },
              {
                kind: 'text',
                text: `You kiss her with your free hand at the back of her neck, her hair tangling between your fingers. The taste of wine is sharp and honeyed at the edges and her body goes rigid against yours before she presses into the kiss, hand still fisted in your robe.`,
              },
              {
                kind: 'text',
                text: `Her mouth opens against yours and a sound escapes her, half-swallowed, her free hand sliding from your chest to your shoulder and gripping hard enough to leave marks through the fabric.`,
              },
              { kind: 'pose', character: jiaohuaLinName, pose: 'smiling' },
              {
                kind: 'text',
                text: `She breaks the kiss and rests her forehead against yours, breathing unsteady, the pulse under your fingers still racing.`,
              },
              {
                kind: 'speech',
                character: jiaohuaLinName,
                pose: 'flushed',
                text: `Her hand tightens on your shoulder, knuckles going white. "You keep catching my hand." Her eyes open, bright with lamplight. She laughs, unsteady. "What am I supposed to do with you, {forename}?"`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `Tighten your grip on her wrist. "Stop reaching." (Take control)`,
                    children: [
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'blushing',
                        text: `She stares at your hand on her wrist and her fingers unclench from your shoulder, spreading flat against your chest. "Make me."`,
                      },
                      {
                        kind: 'text',
                        text: `You push her back across the room until the desk hits her hip and your hands find her collar. She holds still while you work the clasp, chin lifted, eyes on your face, and the silk falls from her shoulders as her hands rise to your chest, fingers spread, waiting.`,
                      },
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        text: `She turns her head, her cheek brushing yours. "Show me."`,
                      },
                      {
                        kind: 'dualCultivation',
                        character: jiaohuaLinName,
                        success: [
                          {
                            kind: 'qi',
                            amount: 'maxqi * 0.4',
                          },
                          {
                            kind: 'approval',
                            character: jiaohuaLinName,
                            amount: '1',
                          },
                          {
                            kind: 'text',
                            text: `Her qi follows yours. The celestial energy of House Lin flows where you guide it, vast and heavy. Her back arches against the desk, hands gripping yours, and she breathes your name against the curve of your neck as the qi crests and breaks through both of you.`,
                          },
                        ],
                        failure: [
                          {
                            kind: 'text',
                            text: `Her qi surges against yours, and the channels tangle. She gasps and pulls back, flexing her fingers.`,
                          },
                          {
                            kind: 'speech',
                            character: jiaohuaLinName,
                            pose: 'blushing',
                            text: `"Old habits." She reaches for you. "Give me your hands. Let me try again."`,
                          },
                        ],
                        traits: jiaohuaLinDomTraits,
                      },
                      {
                        kind: 'selectRelationshipPath',
                        character: jiaohuaLinName,
                        path: 'dom',
                      },
                      {
                        kind: 'flag',
                        flag: jiaohuaLinPathSelected,
                        value: '1',
                        global: true,
                      },
                      {
                        kind: 'text',
                        text: `The formation-lanterns have burned low. Jiaohua leans against the desk beside you, her robe loose across her shoulders, her hair disheveled and her cheeks flushed.`,
                      },
                      { kind: 'pose', character: jiaohuaLinName, pose: 'offering' },
                      {
                        kind: 'text',
                        text: `She pours a fresh cup from the bottle, drinks from it, and passes it to you. The porcelain is warm from her hands.`,
                      },
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'blushing',
                        text: `"We have the rest of the night, {forename}." She leans her shoulder against yours. "And I am not letting you leave this room."`,
                      },
                    ],
                  },
                  {
                    text: `Take her hand and press it to your jaw (Yield to her)`,
                    children: [
                      {
                        kind: 'text',
                        text: `You loosen your grip on her wrist, turn her hand over, and press her palm against the line of your jaw. Her fingers spread against your skin and her whole body goes still for one breath before her grip tightens.`,
                      },
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'sensuous',
                        text: `"Oh." Her thumb presses hard against the hinge of your jaw, tilting your face up. "Oh, {forename}."`,
                      },
                      { kind: 'pose', character: jiaohuaLinName, pose: 'flushed' },
                      {
                        kind: 'text',
                        text: `She kisses you with her hand on your jaw, holding you where she wants you, and her other hand finds the clasp at your collar, works it open, and pushes the fabric back from your shoulders.`,
                      },
                      {
                        kind: 'text',
                        text: `She guides you toward the couch beneath the window, hand warm on the bare skin of your shoulder, and pushes you down onto the cushions before settling over you, her golden hair falling around both your faces.`,
                      },
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'blushing',
                        text: `"Stay." Her palm presses flat against your chest, her thumb at the pulse. "Right there." She waits. "Do not move, {forename}."`,
                      },
                      {
                        kind: 'dualCultivation',
                        character: jiaohuaLinName,
                        success: [
                          {
                            kind: 'qi',
                            amount: 'maxqi * 0.4',
                          },
                          {
                            kind: 'approval',
                            character: jiaohuaLinName,
                            amount: '1',
                          },
                          {
                            kind: 'text',
                            text: `Her qi meets yours and she guides your channels open with steady deliberateness, celestial energy threading through your meridians in long, careful waves. She sets the pace, her hands on your skin, her eyes on your face. When the surge comes she breathes your name against your temple and her grip on your wrists tightens, the qi breaking through both of you at once, gold and silver light spreading along your meridians.`,
                          },
                        ],
                        failure: [
                          {
                            kind: 'text',
                            text: `Her qi surges too fast and your channels buckle under the pressure. She lifts her hands from your chest, flexing her fingers.`,
                          },
                          {
                            kind: 'speech',
                            character: jiaohuaLinName,
                            pose: 'blushing',
                            text: `"Oh, too much." She presses her palms back against your chest. "Hold still, {forename}. Breathe with me. We go again."`,
                          },
                        ],
                        traits: jiaohuaLinSubTraits,
                      },
                      {
                        kind: 'selectRelationshipPath',
                        character: jiaohuaLinName,
                        path: 'sub',
                      },
                      {
                        kind: 'flag',
                        flag: jiaohuaLinPathSelected,
                        value: '1',
                        global: true,
                      },
                      {
                        kind: 'text',
                        text: `The formation-lanterns have burned low. Jiaohua lies against you on the couch, her cheek warm on your shoulder, her hair spread across your chest, one hand tracing lines along your collarbone.`,
                      },
                      {
                        kind: 'speech',
                        character: jiaohuaLinName,
                        pose: 'blushing',
                        text: `She reaches for the wine on the desk, stretching until her fingers close on the nearest cup. "You caught my hand every single time, {forename}." She drinks, then presses the cup into your hand, her eyes bright over the rim. "And then you gave it back."`,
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
  },
};
