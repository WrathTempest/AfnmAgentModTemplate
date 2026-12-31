import { CharacterRelationshipDefinition } from '../../../../types/character';
import { gaoyuPlateauName } from '../../../locations/locationNames';
import { piLipName } from '../piLipFlags';

export const piLipTrueSibling: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 5,
  name: 'True Sibling',
  tooltip:
    'Pi Lip considers you his truest companion, a bond of trust built through shared work and honest words.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: piLipName,
        pose: 'smiling',
        text: `"Travel together? Of course. Wouldn't miss it."`,
      },
    ],
    duration: 5,
    buff: {
      canStack: false,
      stats: {
        protection: {
          value: 17,
          scalesWithCharisma: true,
          stat: undefined,
        },
        barrierMitigation: {
          value: 3,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.07,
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
        intensity: { value: 0.09, scalesWithCharisma: true, stat: 'intensity' },
        control: { value: 0.09, scalesWithCharisma: true, stat: 'control' },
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
        character: piLipName,
        pose: 'smiling',
        text: `"I've got work to get back to, but this was good. Stay safe out there."`,
      },
    ],
  },
  progressionEvent: {
    name: 'The Empty Village',
    tooltip: 'Pi Lip has found one of the villages on his map. He wants you to come with him.',
    locationOverride: gaoyuPlateauName,
    event: [
      {
        kind: 'text',
        text: 'Pi Lip is waiting at the trailhead with a pack and a rolled map tucked under one arm, dark circles under his eyes from another night of working straight through. His step is steady when he falls in beside you.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'thoughtful',
        text: `"I found it on the survey charts last month. A village called Dushan, up on the plateau. Thirty families, no sect protection, no wall." He unrolls the map and taps a small circle drawn in his own hand. "It's been empty for two years."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"What happened to it?"`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'serious',
                text: `"Beast wave. A big one, from the sound of it. The survivors scattered to the lowland towns." He rolls the map up again. "I want to see the site. I need to know what kind of coverage it would have needed."`,
              },
            ],
          },
          {
            text: `"Lead the way."`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'smiling',
                text: `"Thank you. I didn't want to do this one alone."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: 'The trail climbs through scrub and loose rock for an hour before the plateau levels out. The village is visible from a distance: a cluster of low stone buildings arranged around a dry well, roofless and dark. Grass has pushed up through the paths between the houses. The smell of old char carries on the wind.',
      },
      { kind: 'pose', character: piLipName, pose: 'thoughtful' },
      {
        kind: 'text',
        text: 'Pi Lip walks through the village slowly, stopping at each building. He pulls a notebook from his pack and begins sketching the layout, measuring distances between structures by counting his steps, noting the approaches where the terrain drops away and where the ground is flat enough for something large to cross.',
      },
      {
        kind: 'speech',
        character: piLipName,
        text: `"Three entry points." He marks them on his sketch. "The eastern slope is too steep for most beasts, but the north and west are wide open. You could run a cart through either one." He crouches at the edge of the northern approach and runs his hand across the ground. "Claw marks. Deep ones. They came through here."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Check the western approach.',
            children: [
              {
                kind: 'text',
                text: 'The western path is wider, sloping gently from the plateau edge. A collapsed fence runs along one side, its posts snapped clean at the base. You count four buildings along this approach with their walls caved in from the same direction.',
              },
              {
                kind: 'speech',
                character: piLipName,
                pose: 'thoughtful',
                text: `Pi Lip comes over and looks at the broken fence. "Two points of entry, simultaneous. They hit both approaches at once." He writes the note down. "A single ward talisman at either mouth would have funneled them into a choke point. Two talismans and this village might still be standing."`,
              },
            ],
          },
          {
            text: `"How many talismans would it take?"`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'thoughtful',
                text: `"For a village this size? Two at the approach points, one at the well as a fallback. The well is the natural gathering point, so that's where the families would go." He sketches the positions. "Three talismans. I can build three talismans."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: 'He finishes the survey by late afternoon, every building measured, every approach mapped. He sits on the edge of the dry well and flips through the notebook, page after page of similar sketches. You can see at least a dozen other village layouts, each one annotated in his cramped handwriting.',
      },
      {
        kind: 'speech',
        character: piLipName,
        pose: 'sad',
        text: `"My village looked a lot like this one. Same size, same kind of buildings, same open approaches." He closes the notebook on his knee. "No wall, no talismans, no cultivator within a day's travel. When the stars fell too close, there was nothing between the beasts and the front doors."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"You're building the thing that was missing."`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                text: `"That's the idea." He taps the notebook. "Twelve villages surveyed so far. I can build the talismans. The problem is getting them placed and maintained. I can't be everywhere." He looks at you. "But I can start somewhere."`,
              },
            ],
          },
          {
            text: `"Which village is next on the list?"`,
            children: [
              {
                kind: 'speech',
                character: piLipName,
                pose: 'smiling',
                text: `He grins, the tiredness dropping off his face for a moment. "There's one two days south of here. Smaller, but the terrain is worse." He pulls the map out again. "Want to see it?"`,
              },
            ],
          },
        ],
      },
      {
        kind: 'progressRelationship',
        character: piLipName,
      },
      {
        kind: 'text',
        text: 'You walk back down the trail together as the plateau catches the late sun. Pi Lip talks through the talisman designs as he walks, sketching adjustments in the air with his finger, working out how to simplify the arrays so that someone without a cultivation base could reset them after a discharge. He is still talking when the trail reaches the lowlands, his notebook open in one hand, the map tucked under his arm.',
      },
    ],
  },
};
