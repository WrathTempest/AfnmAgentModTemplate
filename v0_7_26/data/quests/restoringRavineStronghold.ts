import { demonicStrongholdName } from '../locations/locationNames';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { genericMaleCultivator3 } from '../characters/genericMaleCultivator3';
import { genericFemaleCultivator, genericFemaleCultivator2 } from '../characters/genericFemaleCultivator';
import type { Quest } from '../../types/quest';
import { firstElder } from '../characters/firstElder';
import { curator } from '../characters/curator';
import { orichalcumIngot } from '../items/material/orichalcumIngot';
import { eonGlass } from '../items/material/eonGlass';
import { spiritCoreMap } from '../items/material/spiritCore';
import { ravineTransportSeal } from '../items/transportSeals/ravineTransportSeal';
import { tr } from '../../util/translation';
import {
  strongholdBranchEstablished,
  strongholdProjectActive,
  strongholdCultivationTier,
  strongholdWorkshopTier,
  strongholdDiscipleTier,
  strongholdQuartersOpenedMonth,
  strongholdTeachingOpenedMonth,
} from './demonicStrongholdFlags';

export const restoringRavineStronghold: Quest = {
  name: 'Restoring the Ravine Stronghold',
  description:
    'Restore the ravine wards and transport formation so the sect can establish a permanent branch.',
  category: 'side',
  acceptFlags: { [strongholdProjectActive]: 1 },
  steps: [
    {
      kind: 'speakToCharacter',
      character: firstElder.name,
      hint: 'Speak with the First Elder about the work ahead.',
      event: [
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'smiling',
          text: '"Come in, {forename}. I have been speaking with the officers we sent to relieve you. The wounded are being cared for, and families have begun arriving to take people home."',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: '"And the people who want to stay?"',
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'thoughtful',
          text: '"We have offered them wages. Some have worked those fields all their lives, and they would rather remain than start again elsewhere. Others are waiting to see what we do with the place."',
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'pointing',
          text: '"I would like you to examine the surviving formations. The steward is arranging the buildings and workers, but our craftsmen need to know which sources they can safely reconnect."',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: '"Are we expecting another attack?"',
              children: [
                {
                  kind: 'speech',
                  character: firstElder.name,
                  pose: 'serious',
                  text: '"We have destroyed a strong branch of their organisation. I doubt they will let that pass. The garrison can hold the gate, but with the transport formation broken, help would have to come by road. That is the first thing we must repair."',
                },
              ],
            },
            {
              text: '"I will see what they need."',
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          text: 'The First Elder spreads a plan across the table between you. "The wards run into the cliff here, then disappear beneath the transport terrace. Find out how they are connected before we supply them with fresh cores. The people who tended the grounds may know where the old housings are."',
        },
      ],
    },
    {
      kind: 'event',
      hint: 'Trace the damaged wards and transport channels at the estate.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'text',
            text: 'You recognise the old man at the receiving office before he sees you. He is kneeling beside a cart, tying a bundle beneath its seat. The young man holding the other end of the cord wears the coat you saw the father bring to the gate.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'shouting',
            nameOverride: 'Visiting Father',
            text: '"Senior! They found him." The father catches his son by the sleeve as you approach. "This is the cultivator I told you about. The one who spoke to me here."',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator3.name,
            pose: 'bowing',
            nameOverride: 'Freed Student',
            text: 'The young man bows, keeping a hand on the cart. "Thank you, senior. They told us there was fighting, but they kept us in the sheds. We only knew you had won when your disciples opened the doors."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Will you be able to travel?"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericMaleCultivator3.name,
            nameOverride: 'Freed Student',
            text: '"The healer says so. Father wants to wait another day, but I want to see my mother."',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'stern',
            nameOverride: 'Visiting Father',
            text: '"Then sit down and let me finish this." The father helps his son onto the seat, then turns back to you. "They gave us food for the road. Is there someone I should thank before we leave?"',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"I will pass on your thanks to the people in the kitchens. Safe travels to you both."',
                children: [],
              },
            ],
          },
          {
            kind: 'text',
            text: 'As the cart passes through the gate, a woman approaches you from the receiving office. She introduces herself as Grower Ren and points towards the cliff above the medicinal gardens. A faint red light moves along a channel cut into its face.',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'worried',
            nameOverride: 'Grower Ren',
            text: '"It started doing that after the fighting, senior. It gets brighter towards evening. We have kept everyone out of the upper beds, but the gardeners used to work there until dark."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Show me where it begins."',
                children: [],
              },
            ],
          },
          {
            kind: 'text',
            text: 'Ren leads you beneath the cliff. At the base, Smith Bao is waiting with one of the sect formation craftsmen beside an open stone housing. The core inside is split, its qi escaping into the channels around it. You feel the flow gather, then strike the broken node hard enough to shake dust from the wall.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'bowing',
            nameOverride: 'Smith Bao',
            text: '"Bao, senior. I made replacement covers for these housings. There is another one behind the drying shed, where the channel goes into the rock. I can show you."',
          },
          {
            kind: 'text',
            text: 'You lay a hand against the housing and restrain the escaping qi while the craftsman opens its channels. Beyond the split core, the flow has doubled back towards the source. Each cycle feeds more qi into the break. You seal the return channel, and the red light fades up the cliff.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'smiling',
            nameOverride: 'Formation Craftsman',
            text: '"That will let us work on it. The upper wards are still connected to the transport terrace. We need to separate them before we power either one."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Leave this source sealed. I will trace the connection from the terrace."',
                children: [],
              },
            ],
          },
          {
            kind: 'text',
            text: 'Bao takes you past the drying shed to the second housing. From there you follow the buried channels up to the terrace, sensing their course through the stone. Under the transport platform, the conduits have fused together. Fragments of glass lie embedded in the metal, and the remaining cores crumble when you lift them out.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Formation Craftsman',
            text: '"We can recover the outer glyphs. The conduits will have to be forged again in orichalcum, with fresh eon glass for the transport nodes. We also need intact spirit cores to regulate the wards. The ones below have been feeding these damaged channels since the assault."',
          },
          {
            kind: 'text',
            text: 'You work around the terrace with the craftsman, isolating each damaged branch before testing the next. By the time you reach the gate wards, you have a plan for two separate formations. The craftsman measures the replacement conduits and counts the empty core housings, writing the quantities beside your markings.',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            nameOverride: 'Grower Ren',
            text: 'Ren meets you as you descend from the terrace. "Can we go back to the gardens?"',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Keep clear of the cliff until the craftsmen have replaced the housings. The lower beds are safe to work."',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'smiling',
            nameOverride: 'Grower Ren',
            text: '"I will tell the others. We can tend the lower beds while you work up here." Ren heads down the path towards the drying shed.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'offering',
            nameOverride: 'Formation Craftsman',
            text: 'The craftsman tears a sheet from his notes and hands it to you. "These are the quantities we need, senior. We can remove the ruined conduits and prepare the housings while you gather the materials. Bring them to the transport terrace when you have them, and we can begin forging the replacements."',
          },
          {
            kind: 'text',
            text: 'You check the quantities against the plan and fold the list into your robes. Behind you, the craftsman calls his assistants up to the sealed source as you leave for the gate.',
          },
        ],
      },
    },
    {
      kind: 'collect',
      hint: `Gather 50 ${orichalcumIngot.name} for the branch ({held} held).`,
      item: orichalcumIngot.name,
      amount: 50,
    },
    {
      kind: 'collect',
      hint: `Gather 18 ${eonGlass.name} for the branch ({held} held).`,
      item: eonGlass.name,
      amount: 18,
    },
    {
      kind: 'collect',
      hint: `Gather 30 ${spiritCoreMap.pillarCreation.name} for the branch ({held} held).`,
      item: spiritCoreMap.pillarCreation.name,
      amount: 30,
    },
    {
      kind: 'event',
      hint: 'Deliver the materials to the craftsmen at the ravine branch.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'choice',
            choices: [
              {
                text: 'Hand over the construction materials',
                condition: {
                  kind: 'multiple',
                  conditions: [
                    { kind: 'item', item: { name: orichalcumIngot.name }, amount: 50 },
                    { kind: 'item', item: { name: eonGlass.name }, amount: 18 },
                    { kind: 'item', item: { name: spiritCoreMap.pillarCreation.name }, amount: 30 },
                  ],
                },
                children: [
                  { kind: 'removeItem', item: { name: orichalcumIngot.name }, amount: '50' },
                  { kind: 'removeItem', item: { name: eonGlass.name }, amount: '18' },
                  {
                    kind: 'removeItem',
                    item: { name: spiritCoreMap.pillarCreation.name },
                    amount: '30',
                  },
                  {
                    kind: 'text',
                    text: 'You deliver the materials to the transport terrace. The craftsmen lay the eon glass beside the recovered glyphs and match the spirit cores to the new ward housings. You help them test a section of orichalcum conduit before they begin forging the full length of the replacement channels.',
                  },
                ],
              },
              {
                text: `Return with the remaining materials`,
                children: [{ kind: 'exit', preventQuestStepCompletion: true }],
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'wait',
      months: 12,
      hint: 'Allow one year for the craftsmen and instructors to complete the work.',
    },
    {
      kind: 'event',
      hint: 'Return to the ravine branch when the work is complete.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'text',
            text: 'You reach the gate as the First Elder steps from the restored transport formation. Light passes along the terrace beneath his feet, then fades as the formation closes. He waits for you beside the source housing, which the craftsmen have left open for inspection.',
          },
          {
            kind: 'speech',
            character: firstElder.name,
            text: '"I came directly from the mountains. The connection held throughout. Will you examine the gate wards while I make the return journey?"',
          },
          {
            kind: 'text',
            text: "You descend to the housing Bao showed you. Its new core feeds a steady flow up the cliff, where the barrier stretches across the ravine. As the transport formation opens above, you keep a thread of qi against the ward channel. The flow remains steady through the Elder's departure and his return.",
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"The wards held. Activating the terrace no longer draws from them."',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: firstElder.name,
            pose: 'smiling',
            text: '"Then we can bring supplies through and relieve the garrison. I have disciples waiting at the mountains. The steward has prepared rooms for them and the healer."',
          },
          {
            kind: 'text',
            text: 'Ren and Bao join you at the foot of the terrace. Ren has brought a bundle of freshly cut herbs, their leaves wrapped in damp cloth. She unfolds it for you, revealing pale roots threaded with fine strands of qi.',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'offering',
            nameOverride: 'Grower Ren',
            text: '"These came from the upper beds. We have kept a few alive, but the growing formations have been failing for years. Would you look at them when you have time?"',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Smith Bao',
            text: '"I have furnaces worth recovering too, senior. Their housings are intact. I need someone who can examine the channels under the forge before I try to light them."',
          },
          {
            kind: 'speech',
            character: firstElder.name,
            text: '"We will also need to restore the practice courts before we bring new disciples here. Decide which work you wish to begin. I will send the craftsmen to assist you."',
          },
          {
            kind: 'speech',
            character: firstElder.name,
            pose: 'offering',
            text: 'The First Elder hands you a bundle of transport seals. "These are attuned to the terrace. You can come back here directly when you have what you need."',
          },
          { kind: 'addItem', item: { name: ravineTransportSeal.name }, amount: '5' },
          { kind: 'flag', flag: strongholdBranchEstablished, value: '1', global: true },
          { kind: 'flag', flag: strongholdProjectActive, value: '0', global: true },
        ],
      },
    },
  ],
  rewards: [],
};

export const ravineCultivationI: Quest = {
  name: 'Ravine Cultivation Grounds',
  description:
    "Restore the garrison's cultivation formations with the help of a former attendant. Adds an annual branch allocation of three empowered Pillar Creation shards of one kind or one resplendent shard from a curated selection, separate from the usual sect supplies. Construction takes one year after delivery.",
  category: 'side',
  acceptFlags: { [strongholdProjectActive]: 1 },
  abandonment: { throughStep: 4, flags: { [strongholdProjectActive]: 0 } },
  steps: [
    {
      kind: 'speakToCharacter',
      character: firstElder.name,
      hint: 'Speak with the First Elder about the work ahead.',
      event: [
        {
          kind: 'speech',
          character: firstElder.name,
          text: '"The garrison have asked to use the cultivation hall. They have been taking turns in their sleeping quarters, but there is too little space for them to practise safely."',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: '"Has the hall been made safe?"',
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'serious',
          text: '"The main formation has been broken, but its channels run through the adjoining rooms. I want them traced before anyone starts cultivating there. An attendant who worked in the hall has offered to show you where they go."',
        },
        {
          kind: 'speech',
          character: firstElder.name,
          text: '"Her name is Lian. She kept the keys when the household fell, and she has been letting the craftsmen into the rooms. Arrange a time with her before you go."',
        },
      ],
    },
    {
      kind: 'event',
      hint: 'Walk through the old cultivation hall with a former attendant.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'text',
            text: 'The attendant has unlocked the outer doors when you arrive. She introduces herself as Lian and leads you past a row of narrow rooms. Dust lies thick on the mats, except where someone has dragged one into the passage to reach a hatch in the floor.',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'offering',
            nameOverride: tr('Lian', undefined, 'chinese-forename'),
            text: '"The craftsmen opened that yesterday. They were trying to reach the channels from above." She hands you a key. "There is a stair behind the third door. We used it to carry food down."',
          },
          {
            kind: 'text',
            text: 'You unlock the door and descend with her. Beneath the rooms, channels converge at the base of a wall and rise towards the ritual chamber on the upper floor. You follow their course with a thread of qi until you reach the section you broke after the assault. Lian waits beside the stairs while you examine it.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Did they let you down here while it was running?"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'worried',
            nameOverride: tr('Lian', undefined, 'chinese-forename'),
            text: '"Only as far as the stair. One of the teachers would take the food through. I used to wait here for the bowls, but I could hear them further in."',
          },
          {
            kind: 'text',
            text: 'Lian stops beside an opening too narrow for you to pass through. Beyond it, another channel disappears beneath the next room. You call the craftsmen down and show them where to lift the floor.',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'worried',
            nameOverride: tr('Lian', undefined, 'chinese-forename'),
            text: '"Will you have to keep the rooms connected?"',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"No. We can give each room its own formation."',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            nameOverride: tr('Lian', undefined, 'chinese-forename'),
            text: '"Then I should show you the rooms on the other side too. The teachers used them, so we usually kept them locked."',
          },
          { kind: 'pose', character: genericFemaleCultivator.name, pose: 'examining' },
          {
            kind: 'text',
            text: 'Back upstairs, Lian sorts through the keys while you force open a shutter swollen into its frame. The light reaches a bolt on the outside of the next door. You try it, then leave the door open for the craftsmen following you.',
          },
          {
            kind: 'text',
            text: 'With the rooms open, you send a thin stream of qi through the surviving intake. It passes beneath the first mat, then pulls sharply towards the upper chamber. You cut the flow and open the floor above the junction. The glyph there diverts qi from every occupied room into the same channel.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Remove these junctions. We will rebuild the supply to each room separately."',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Formation Craftsman',
            text: '"We can reuse the intake, but we will need orichalcum for the new channels. Each room will also need spirit cores of its own to regulate the flow. I will mark the housings on the plan while you check the remaining rooms."',
          },
          {
            kind: 'text',
            text: 'You trace the rest of the hall, testing each branch until you have accounted for every connection to the upper chamber. The craftsman uses your markings to calculate the metal and cores needed for the replacement formations.',
          },
        ],
      },
    },
    {
      kind: 'collect',
      hint: `Gather 30 ${orichalcumIngot.name} for the branch ({held} held).`,
      item: orichalcumIngot.name,
      amount: 30,
    },
    {
      kind: 'collect',
      hint: `Gather 45 ${spiritCoreMap.pillarCreation.name} for the branch ({held} held).`,
      item: spiritCoreMap.pillarCreation.name,
      amount: 45,
    },
    {
      kind: 'event',
      hint: 'Deliver the materials to the craftsmen at the ravine branch.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'choice',
            choices: [
              {
                text: 'Hand over the construction materials',
                condition: {
                  kind: 'multiple',
                  conditions: [
                    { kind: 'item', item: { name: orichalcumIngot.name }, amount: 30 },
                    { kind: 'item', item: { name: spiritCoreMap.pillarCreation.name }, amount: 45 },
                  ],
                },
                children: [
                  { kind: 'removeItem', item: { name: orichalcumIngot.name }, amount: '30' },
                  {
                    kind: 'removeItem',
                    item: { name: spiritCoreMap.pillarCreation.name },
                    amount: '45',
                  },
                  {
                    kind: 'text',
                    text: 'You carry the cores into the hall, where the lifted floor exposes the passages Lian showed you. The craftsmen have cut through the old channels and are laying out the sources for the separate rooms. You leave the materials beside their tools and stop at the doorway to watch them fit the first housing.',
                  },
                ],
              },
              {
                text: `Return with the remaining materials`,
                children: [{ kind: 'exit', preventQuestStepCompletion: true }],
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'wait',
      months: 12,
      hint: 'Allow one year for the craftsmen and instructors to complete the work.',
    },
    {
      kind: 'event',
      hint: 'Return to the ravine branch when the work is complete.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'text',
            text: 'You find Lian at a table inside the cultivation hall, arranging bookings with two disciples from the garrison. She enters their names beside the evening hours, then shows them along the passage. You wait by the table until she returns.',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            nameOverride: tr('Lian', undefined, 'chinese-forename'),
            text: '"The Elder is in the courtyard, senior. The craftsmen have left the source housing open for your inspection. Shall I take you through?"',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"In a moment. Have you decided to stay here?"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'weary',
            nameOverride: tr('Lian', undefined, 'chinese-forename'),
            text: '"Yes. I went to stay with my sister while the floors were being lifted. The steward wrote to ask if I would come back to manage the rooms. We agreed on mornings, so I can still help her at home."',
          },
          {
            kind: 'text',
            text: 'Lian leads you along the passage to the courtyard. The First Elder is speaking to a craftsman beside the removed floor slabs. He comes over as you reach the doorway.',
          },
          {
            kind: 'speech',
            character: firstElder.name,
            text: '"The garrison are testing the rooms. I would like you to examine the supply while they cultivate. The craftsmen are waiting by the source."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Has anyone had trouble with the formations?"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: firstElder.name,
            pose: 'thoughtful',
            text: '"The flow has been steady so far. Check the junctions beneath the passage. Those were the connections we had to replace."',
          },
          {
            kind: 'text',
            text: 'You kneel beside the open housing and follow its channels with a thread of qi. As the disciples circulate in the adjoining rooms, each regulator draws from the source independently. You have them stop and resume in turn, checking that the changing demand leaves the other rooms supplied.',
          },
          {
            kind: 'speech',
            character: firstElder.name,
            pose: 'smiling',
            text: '"The garrison can resume their cultivation between assignments. I have also arranged an annual allocation of shards for your work here. The Curator will have it ready at the sect distribution."',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'smiling',
            nameOverride: tr('Lian', undefined, 'chinese-forename'),
            text: 'Lian joins you beside the housing. "Senior, may the evening attendant watch you close it? She needs to know how to shut off the supply if someone has trouble."',
          },
          {
            kind: 'text',
            text: 'You show the attendant the control glyph before fitting the cover over the source. She follows the channel back to the shutoff and tries it under your supervision. Once the flow is restored, you rejoin the Elder in the courtyard.',
          },
          { kind: 'flag', flag: strongholdCultivationTier, value: '1', global: true },
          { kind: 'flag', flag: strongholdProjectActive, value: '0', global: true },
        ],
      },
    },
  ],
  rewards: [],
};

export const ravineCultivationII: Quest = {
  name: 'Ravine Spiritual Gardens',
  description:
    'Recover the upper medicinal gardens by rebuilding the formations that sustain their qi-rich plants. Opens the herb field and adds Life Flourishing shard choices to the annual branch allocation. Pillar Creation choices remain available. Construction takes one year after delivery.',
  category: 'side',
  acceptFlags: { [strongholdProjectActive]: 1 },
  abandonment: { throughStep: 4, flags: { [strongholdProjectActive]: 0 } },
  steps: [
    {
      kind: 'speakToCharacter',
      character: firstElder.name,
      hint: 'Speak with the First Elder about the work ahead.',
      event: [
        {
          kind: 'speech',
          character: firstElder.name,
          text: '"Ren has brought me roots from the upper gardens. Our pill refiners recognised them immediately. They have been buying the same herbs through merchants for years."',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: '"Can she grow more?"',
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'serious',
          text: '"She has kept enough plants alive to take cuttings, but most of the beds have failed. Go and examine the formations beneath them. Our refiners would be very interested in a steady supply of those roots."',
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'pointing',
          text: '"Ren will show you which plants survived. She has worked those gardens for years. If you can restore their qi supply, she can begin replanting."',
        },
      ],
    },
    {
      kind: 'event',
      hint: 'Examine the failing growing formations beneath the upper medicinal gardens.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'text',
            text: 'Ren takes you through the upper gardens to a bed enclosed by low stone walls. The plants inside have silver veins running through dark leaves. Beyond the wall, the same plants have grown thin and yellow. You feel dense qi beneath the healthy bed, gathered around a buried formation.',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            nameOverride: 'Grower Ren',
            text: '"We used to grow them across this whole terrace. Now they only take here. I tried planting further down, but the roots shrivelled before the shoots opened."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Were the formations still running when you planted them?"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'worried',
            nameOverride: 'Grower Ren',
            text: '"The stones were lit. Bao replaced a cracked cover for us, but that made no difference. I kept seed from the plants that survived."',
          },
          {
            kind: 'text',
            text: 'You kneel beside the wall and pass qi through the earth. Beneath the surviving plants, old channels draw from a natural flow deep in the slope. Further along the terrace, that flow escapes through fractured nodes. You clear soil from one and find a core worn hollow inside its housing.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Formation Craftsman',
            text: '"These formations have been running far beyond the capacity of their sources. We can rebuild the damaged sections, but the qi here will exhaust ordinary replacements just as quickly."',
          },
          {
            kind: 'text',
            text: 'You open a path through the damaged node and hold the flow steady. Qi gathers along the bed, catching in the fine roots beneath your hand. Ren brings you a cutting from the healthy plants to compare. Its roots carry the same dense flow.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Use Life Flourishing cores. We need eon glass at the regulating nodes as well. Bring the flow up gradually once the roots have taken."',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'worried',
            nameOverride: 'Grower Ren',
            text: '"Can we keep planting this bed while you work? I have enough cuttings for the next terrace, if we can keep them alive."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Keep them here for now. We can leave this section running while we replace the others."',
                children: [],
              },
            ],
          },
          {
            kind: 'text',
            text: 'You isolate the surviving bed and trace the formation across the rest of the gardens with the craftsmen. Ren shows them the irrigation channels so they can reach the buried nodes without interrupting water to the fields below. You leave with the measurements for the new glass nodes and core housings.',
          },
        ],
      },
    },
    {
      kind: 'collect',
      hint: `Gather 27 ${eonGlass.name} for the branch ({held} held).`,
      item: eonGlass.name,
      amount: 27,
    },
    {
      kind: 'collect',
      hint: `Gather 30 ${spiritCoreMap.lifeFlourishing.name} for the branch ({held} held).`,
      item: spiritCoreMap.lifeFlourishing.name,
      amount: 30,
    },
    {
      kind: 'event',
      hint: 'Deliver the materials to the craftsmen at the ravine branch.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'choice',
            choices: [
              {
                text: 'Hand over the construction materials',
                condition: {
                  kind: 'multiple',
                  conditions: [
                    { kind: 'item', item: { name: eonGlass.name }, amount: 27 },
                    {
                      kind: 'item',
                      item: { name: spiritCoreMap.lifeFlourishing.name },
                      amount: 30,
                    },
                  ],
                },
                children: [
                  { kind: 'removeItem', item: { name: eonGlass.name }, amount: '27' },
                  {
                    kind: 'removeItem',
                    item: { name: spiritCoreMap.lifeFlourishing.name },
                    amount: '30',
                  },
                  {
                    kind: 'text',
                    text: 'You deliver the glass and cores to the upper gardens. The craftsmen have exposed the damaged nodes, leaving the surviving bed supplied through the channels you isolated. You hold the qi back while they fit the first new regulator, then release a thin flow through it to check the glass before work begins on the remaining beds.',
                  },
                ],
              },
              {
                text: `Return with the remaining materials`,
                children: [{ kind: 'exit', preventQuestStepCompletion: true }],
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'wait',
      months: 12,
      hint: 'Allow one year for the craftsmen and instructors to complete the work.',
    },
    {
      kind: 'event',
      hint: 'Return to the ravine branch when the work is complete.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'text',
            text: 'The smell of hot medicinal roots reaches you halfway up the path. In the drying shed, growers turn slices across broad trays. Ren is helping the Curator compare the dried roots with a sample he has brought. She moves a tray to make room for you at the table.',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            nameOverride: 'Grower Ren',
            text: '"We have dried the rest of the crop, senior. The Curator has been telling me how much the refiners want next time."',
          },
          {
            kind: 'speech',
            character: curator.name,
            pose: 'smiling',
            text: '"They used the whole batch and asked when we could send another. I have a buyer waiting as well, but Ren wants to see another harvest before we agree to regular deliveries."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"What are you waiting to find out?"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            nameOverride: 'Grower Ren',
            text: '"How well the roots take after we divide them. Some of the beds were thin this year. I want to plant more of those roots back and see how they grow before I promise a larger crop."',
          },
          {
            kind: 'speech',
            character: curator.name,
            text: '"The buyer will pay well for a reliable supply. I can agree to a smaller amount."',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            nameOverride: 'Grower Ren',
            text: '"I would still like to wait. We have only just replanted. You can take these jars, but I need to keep the roots in the beds until we know how they have taken."',
          },
          {
            kind: 'text',
            text: 'A formation craftsman arrives while the Curator checks the jars. You follow him outside, where the replanted terraces extend below the drying shed. Silver veins shine through the leaves as you send a thread of qi into the nearest node.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Formation Craftsman',
            text: '"We have brought every bed into use. Ren has been taking cuttings from the oldest plants. The new roots are drawing well."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Follow the flow through the replanted beds.',
                children: [],
              },
            ],
          },
          {
            kind: 'text',
            text: 'You trace the flow across the terrace, through the new glass nodes and into the dense roots. The cores hold steady as the plants draw from them. At the furthest bed, where Ren showed you the dying shoots, fresh leaves have spread over the stone edging. You return to the shed while the craftsman closes the housing.',
          },
          {
            kind: 'speech',
            character: curator.name,
            text: '"Very well. I will sell this harvest and leave the next one open." The Curator puts the jar back in its padded case. "Our refiners have first claim on what they need. The rest should buy us some worthwhile cultivation supplies."',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'offering',
            nameOverride: 'Grower Ren',
            text: '"Let me pack the jars before you take them. These lids work loose on the road."',
          },
          { kind: 'flag', flag: strongholdCultivationTier, value: '2', global: true },
          { kind: 'flag', flag: strongholdProjectActive, value: '0', global: true },
        ],
      },
    },
  ],
  rewards: [],
};

export const ravineWorkshopsI: Quest = {
  name: 'Ravine Refining Workshops',
  description:
    'Help Bao expand the workshops while keeping the farms and mill supplied. Opens crafting and recipe halls. Both favour exchanges stock three of each empowered shard and one of each resplendent shard in the branch Pillar Creation selection every quarter. Construction takes one year after delivery.',
  category: 'side',
  acceptFlags: { [strongholdProjectActive]: 1 },
  abandonment: { throughStep: 4, flags: { [strongholdProjectActive]: 0 } },
  steps: [
    {
      kind: 'speakToCharacter',
      character: firstElder.name,
      hint: 'Speak with the First Elder about the work ahead.',
      event: [
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'thoughtful',
          text: '"Bao has asked to reopen the workshops. He has been turning work away while he catches up with repairs for the farms. I have his furnace plans here, if you would look at them."',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: '"What is holding him up?"',
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          text: '"Most of the furnaces are cold. He can keep the farms supplied with the one he has, but there is little room for anything else. The Curator wants to place work with him, and visiting disciples have been asking for a place to craft."',
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'pointing',
          text: '"Take the Curator down there with you. Bao wants the work. I would like them to agree on what he needs before either of them promises a delivery."',
        },
      ],
    },
    {
      kind: 'event',
      hint: 'Arrange the workshop repairs with Bao and the Curator.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'text',
            text: 'You have to raise your voice to greet Bao over the hammering. Bao leaves an apprentice at the anvil and leads you and the Curator to a bench covered in broken tools. The Curator clears a space for his drawing, then pauses with a cracked ploughshare in his hands.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Smith Bao',
            text: '"That belongs with the axle on the end. You can put it underneath for now."',
          },
          {
            kind: 'speech',
            character: curator.name,
            pose: 'examining',
            text: '"How long have these been waiting?"',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Smith Bao',
            text: '"The axle came in this morning. The ploughshare has been here longer." Bao spreads the drawing over an empty crate for you. "I can cast these housings, senior, but I will need the back furnaces working. There is room there for the moulds and a second crew."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Can your apprentices do it?"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'pointing',
            nameOverride: 'Smith Bao',
            text: '"They can help me prepare the moulds. I will need to work beside them for the pouring and teach them how to check the channels afterwards. We could start with a small batch while the other furnaces are being rebuilt."',
          },
          {
            kind: 'speech',
            character: curator.name,
            text: '"I can obtain copies of the methods we use at the sect. Would those help?"',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Smith Bao',
            text: '"Yes, the mould drawings would help. Could you also send someone who has cast this design before? I would like to go through the first batch with them."',
          },
          {
            kind: 'speech',
            character: curator.name,
            text: '"I will ask at the crafting hall. They can send someone once we know which furnaces will be usable."',
          },
          {
            kind: 'text',
            text: 'Bao takes you to the back of the workshop, where the cold furnaces share a broad stone foundation. Through a gap in the lining you can see metal channels descending beneath the floor. You reach into the gap with a thread of qi and follow them towards the source.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Open the source housings for me. I need to check how these furnaces are connected."',
                children: [],
              },
            ],
          },
          {
            kind: 'text',
            text: 'You go along the back wall with Bao while the Curator stays beside the drawing. Bao lifts the loose lining from each furnace and shows you where the channels beneath it have cracked. You mark the damaged sections for the craftsmen, leaving the working furnace and its crowded bench clear.',
          },
          {
            kind: 'text',
            text: 'Beneath the last furnace, you find a source housing sealed to a channel descending into the forge floor. When you feed qi into it, every cold furnace along the wall begins to warm. Bao steps away from the lining he has lifted, and you stop the flow.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'startled',
            nameOverride: 'Smith Bao',
            text: '"They all draw through that? I need to be able to cool one while the others are working."',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Formation Craftsman',
            text: '"We can give each furnace its own source and regulator. The shared channel is badly scorched. It will need to come out."',
          },
          {
            kind: 'text',
            text: "You open the remaining housings with the craftsman and examine the fused metal beneath them. Replacing it will take fresh orichalcum, while intact spirit cores will let the furnaces sustain their heat independently. You mark the new routes on Bao's plan and take the material list with you.",
          },
        ],
      },
    },
    {
      kind: 'collect',
      hint: `Gather 60 ${orichalcumIngot.name} for the branch ({held} held).`,
      item: orichalcumIngot.name,
      amount: 60,
    },
    {
      kind: 'collect',
      hint: `Gather 30 ${spiritCoreMap.pillarCreation.name} for the branch ({held} held).`,
      item: spiritCoreMap.pillarCreation.name,
      amount: 30,
    },
    {
      kind: 'event',
      hint: 'Deliver the materials to the craftsmen at the ravine branch.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'choice',
            choices: [
              {
                text: 'Hand over the construction materials',
                condition: {
                  kind: 'multiple',
                  conditions: [
                    { kind: 'item', item: { name: orichalcumIngot.name }, amount: 60 },
                    { kind: 'item', item: { name: spiritCoreMap.pillarCreation.name }, amount: 30 },
                  ],
                },
                children: [
                  { kind: 'removeItem', item: { name: orichalcumIngot.name }, amount: '60' },
                  {
                    kind: 'removeItem',
                    item: { name: spiritCoreMap.pillarCreation.name },
                    amount: '30',
                  },
                  {
                    kind: 'text',
                    text: 'Bao brings his apprentices to help unpack the materials. You set the cores beside the stripped furnaces while they stack the ingots along the wall. The Curator has sent the promised manuals, and an apprentice brings one over to ask Bao about a diagram before they begin.',
                  },
                ],
              },
              {
                text: `Return with the remaining materials`,
                children: [{ kind: 'exit', preventQuestStepCompletion: true }],
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'wait',
      months: 12,
      hint: 'Allow one year for the craftsmen and instructors to complete the work.',
    },
    {
      kind: 'event',
      hint: 'Return to the ravine branch when the work is complete.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'text',
            text: 'You enter the workshop to find Bao and the Curator on opposite sides of a newly cast formation housing. A young smith stands beside Bao, rubbing casting dust from her palms. The housing has been cut open, exposing the channels inside.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Smith Bao',
            text: '"We cut one from each batch. Come and look, senior. You can see where the metal reached the end of the mould."',
          },
          {
            kind: 'speech',
            character: curator.name,
            pose: 'examining',
            text: '"Was this cast before or after you replaced the mould?"',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Smith Bao',
            text: '"After. The first mould left sand in the channels. We packed the second more firmly and let it dry longer."',
          },
          {
            kind: 'text',
            text: 'The Curator leans over the cut face with you. You feed a little qi into the intact half and feel it travel to the exposed ends of the channels. Casting sand still clings to the outer rim, but the metal within is smooth.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"The channels are sound. Have you tested the finished housings as well?"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            nameOverride: 'Workshop Apprentice',
            text: '"All of them, senior. Two had blocked channels. We have recast those and checked them again."',
          },
          {
            kind: 'speech',
            character: curator.name,
            text: '"Then show me those results. If we are to keep placing orders here, I need to know what each batch has cost."',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Smith Bao',
            text: '"She has them. I asked her to keep the figures while we worked."',
          },
          {
            kind: 'text',
            text: 'The apprentice fetches a soot-marked notebook and opens it beside the casting. As the Curator works through the figures with her, Bao takes you to the new benches. A copy of a sect crafting manual lies open at one, held flat by a pair of tongs.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'smiling',
            nameOverride: 'Smith Bao',
            text: '"You are welcome to work here too. Tell me if there is something we ought to stock for you. We are still finding things we forgot to ask for."',
          },
          {
            kind: 'speech',
            character: firstElder.name,
            text: 'The First Elder joins you by the furnace. "I have arranged for more manuals to be brought over. The Curator tells me the first sales will cover supplies for the workshops and leave something for the vault."',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Smith Bao',
            text: '"Could you include the mould drawings for larger housings? We have room to cast them now, but I need to know how much metal to keep aside."',
          },
          {
            kind: 'speech',
            character: firstElder.name,
            text: '"Yes. Mark the ones you need before I leave, and I will have them copied."',
          },
          { kind: 'flag', flag: strongholdWorkshopTier, value: '1', global: true },
          { kind: 'flag', flag: strongholdProjectActive, value: '0', global: true },
        ],
      },
    },
  ],
  rewards: [],
};

export const ravineWorkshopsII: Quest = {
  name: 'Ravine Artefact Workshops',
  description:
    'Help Bao prepare a hall for more demanding forging work. Opens reforging and adds Greater Zhong Left and Right, Shengsheng, Qiyuan, Pianfen Left and Wanfu shards at both favour exchanges. Each exchange stocks three of each empowered kind and one of each resplendent kind quarterly. Pillar Creation stock continues. Construction takes one year after delivery.',
  category: 'side',
  acceptFlags: { [strongholdProjectActive]: 1 },
  abandonment: { throughStep: 4, flags: { [strongholdProjectActive]: 0 } },
  steps: [
    {
      kind: 'speakToCharacter',
      character: firstElder.name,
      hint: 'Speak with the First Elder about the work ahead.',
      event: [
        {
          kind: 'speech',
          character: firstElder.name,
          text: '"Bao has asked me to send you to the workshops. He has been attempting to reforge an artefact, and he has reached the limit of what his furnace will do."',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: '"Does he want help finishing it?"',
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'thoughtful',
          text: '"He has asked us to build a furnace that can sustain the heat he needs. The craftsmen have drawn up plans, but they want to examine the piece he was working on before they begin."',
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'pointing',
          text: '"Go and look at what he has attempted. You will know better than I do whether his plans can accommodate work at your realm. If we build this hall, I would like you to be able to use it."',
        },
      ],
    },
    {
      kind: 'event',
      hint: 'Help Bao lay out the new forging hall.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'text',
            text: 'Bao brings a spearhead from a shelf above his bench and lays it on a folded cloth before you. Its socket bears the worn remains of a formation. Near the tip, the metal is pitted around a shallow crack.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Smith Bao',
            text: '"A caravan guard brought this in. He wanted to keep it, so I said I would try to reforge it. I got as far as opening the crack."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"What happened when you heated it?"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'examining',
            nameOverride: 'Smith Bao',
            text: '"The outer metal softened. The core hardly warmed at all. I kept feeding the furnace until the lining began to split, then I stopped."',
          },
          {
            kind: 'text',
            text: 'You pass qi through the spearhead. It catches where the damaged channels reach the core, and you ease it back before the metal heats in your hand. Bao watches your fingers, then fetches his drawings.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'examining',
            nameOverride: 'Smith Bao',
            text: '"I have worked that metal before, with a master supplying the heat. Here, I would need the furnace to hold it for me. Your craftsmen say it can be done."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"And the guard? Is he still waiting?"',
                children: [
                  {
                    kind: 'speech',
                    character: genericMaleCultivator.name,
                    pose: 'pointing',
                    nameOverride: 'Smith Bao',
                    text: '"He has borrowed one of ours for now. He agreed to leave this with me while we work on the furnace. I sent word with the last caravan to tell him how we were getting on."',
                  },
                ],
              },
              {
                text: '"Show me what you have planned."',
                children: [],
              },
            ],
          },
          {
            kind: 'text',
            text: "Bao opens the old furnace for you. You guide qi through its regulator, increasing the flow until the heat reaches the inner lining. The source begins to pulse unevenly before the metal on Bao's tongs softens. You withdraw your qi and let the furnace cool.",
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Formation Craftsman',
            text: '"The new formation needs Life Flourishing cores to sustain that flow. We will have to forge wider channels from orichalcum as well. I can work out the quantities from the hall measurements."',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'pointing',
            nameOverride: 'Smith Bao',
            text: '"I want the furnace in the hall next door, with the quenching trough beside it. The apprentices could work at the benches along the far wall. That would leave room for us to carry hot metal between them."',
          },
          {
            kind: 'text',
            text: 'You take the drawings into the empty hall. Bao shows you where the craftsmen propose to place the source and how its channels will feed the furnace. You follow the route with him, checking the space around the nodes where the stone will need to hold the greatest heat.',
          },
          {
            kind: 'text',
            text: 'You compare the proposed channels with those in the old furnace and widen the turns nearest the source. Bao marks the space he needs around the crucible while the craftsman calculates the metal and cores required to build it.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'smiling',
            nameOverride: 'Smith Bao',
            text: '"Would you come back when we light it? Once we have reforged the head, I need you to test the channels under a stronger flow than I can manage."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Keep the spearhead. We can use it for the first attempt."',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'bowing',
            nameOverride: 'Smith Bao',
            text: '"I will put it aside, senior." Bao wraps the head in its cloth while the craftsman finishes the material list for you. "Bring the cores and metal here when you have them. We will have the old fittings cleared out by then."',
          },
        ],
      },
    },
    {
      kind: 'collect',
      hint: `Gather 75 ${orichalcumIngot.name} for the branch ({held} held).`,
      item: orichalcumIngot.name,
      amount: 75,
    },
    {
      kind: 'collect',
      hint: `Gather 45 ${spiritCoreMap.lifeFlourishing.name} for the branch ({held} held).`,
      item: spiritCoreMap.lifeFlourishing.name,
      amount: 45,
    },
    {
      kind: 'event',
      hint: 'Deliver the materials to the craftsmen at the ravine branch.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'choice',
            choices: [
              {
                text: 'Hand over the construction materials',
                condition: {
                  kind: 'multiple',
                  conditions: [
                    { kind: 'item', item: { name: orichalcumIngot.name }, amount: 75 },
                    {
                      kind: 'item',
                      item: { name: spiritCoreMap.lifeFlourishing.name },
                      amount: 45,
                    },
                  ],
                },
                children: [
                  { kind: 'removeItem', item: { name: orichalcumIngot.name }, amount: '75' },
                  {
                    kind: 'removeItem',
                    item: { name: spiritCoreMap.lifeFlourishing.name },
                    amount: '45',
                  },
                  {
                    kind: 'text',
                    text: 'You find Bao in the empty hall, going over the furnace drawings with the craftsmen. He clears space for the cores while you unpack them. The spearhead lies on a shelf beside the door, wrapped in the same cloth, and Bao moves it further from the dust before helping you with the ingots.',
                  },
                ],
              },
              {
                text: `Return with the remaining materials`,
                children: [{ kind: 'exit', preventQuestStepCompletion: true }],
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'wait',
      months: 12,
      hint: 'Allow one year for the craftsmen and instructors to complete the work.',
    },
    {
      kind: 'event',
      hint: 'Return to the ravine branch when the work is complete.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'text',
            text: 'Bao has the spearhead ready when you return. You recognise the old socket, but the damaged tip has been drawn out and shaped again. Beside the new furnace, the apprentice you met over the formation castings is clearing scale from an anvil. The Curator has arranged for the guard to come and try the weapon once you have examined it.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Smith Bao',
            text: '"We opened the crack right through and worked it closed. I have left the channels bare until you try it. Will you?"',
          },
          {
            kind: 'text',
            text: 'You take the spearhead by its socket and let qi enter the unfinished channels. The flow reaches the reworked tip, then falters at a narrow turn. You withdraw it and point out the place to Bao. The apprentice leans over the bench beside you.',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            nameOverride: 'Workshop Apprentice',
            text: '"That was where I joined the old channel. I was trying to keep clear of the edge."',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Smith Bao',
            text: '"There is room to widen it towards the socket. Bring the fine tool."',
          },
          {
            kind: 'text',
            text: 'You hold the metal while she recuts the turn. On the next attempt your qi reaches the tip with enough force to make the tongs on the bench rattle. Bao asks you to hold it there while the apprentice examines the join, then you let the flow subside.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"It holds. How much of the original did you have to replace?"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'examining',
            nameOverride: 'Smith Bao',
            text: '"A strip along the cracked edge. We heated the whole head, so I could work the new metal into it. It took several attempts to get the temperature right."',
          },
          {
            kind: 'speech',
            character: curator.name,
            pose: 'examining',
            text: 'The Curator comes over as you lay the spearhead down. "The guard is in the courtyard. May I bring him in?"',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Smith Bao',
            text: '"Please do. We still have to fit the shaft, but he can try the channels while it is here on the bench."',
          },
          {
            kind: 'speech',
            character: curator.name,
            text: '"I will fetch him. He brought the spear you lent him, too. I left it by the door."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Stay to meet the guard.',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            nameOverride: 'Workshop Apprentice',
            text: '"I have the shaft ready, master. Shall I bring it over?"',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Smith Bao',
            text: '"Yes, and bring the fittings." Bao moves aside as the Curator brings the guard to your bench. The guard picks up the head and holds it between his palms. "Try it gently at first. We have widened the channel near the socket."',
          },
          {
            kind: 'text',
            text: 'You stay beside the bench as the guard feeds qi through the metal. He pauses at the repaired join, then repeats the attempt while Bao explains where you found the fault. The apprentice lays the shaft beside his hand and waits for him to finish before measuring the fit.',
          },
          { kind: 'flag', flag: strongholdWorkshopTier, value: '2', global: true },
          { kind: 'flag', flag: strongholdProjectActive, value: '0', global: true },
        ],
      },
    },
  ],
  rewards: [],
};

export const ravineDisciplesI: Quest = {
  name: 'Ravine Disciple Residences',
  description:
    'Rebuild the eastern court wards to accommodate more branch disciples. The steward arranges their quarters and replacement homes for the resident families. The sect admits six additional Outer Disciples each year once the quarters open. Construction takes one year after delivery.',
  category: 'side',
  acceptFlags: { [strongholdProjectActive]: 1 },
  abandonment: { throughStep: 4, flags: { [strongholdProjectActive]: 0 } },
  steps: [
    {
      kind: 'speakToCharacter',
      character: firstElder.name,
      hint: 'Speak with the First Elder about the work ahead.',
      event: [
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'serious',
          text: '"We have more applicants than we can house at the mountains. The eastern court could take new disciples, but its practice wards have failed. One of the garrison\'s techniques struck an occupied room."',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: '"Was anyone hurt?"',
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'stern',
          text: '"No. The steward has closed the practice ground and is moving the families into repaired houses by the granary. I want you to examine the wards before we decide whether to reopen the court."',
        },
        {
          kind: 'speech',
          character: firstElder.name,
          text: '"Speak with Suyue when you arrive. Her family was in the room that was struck. She can show you where it happened. The craftsmen will help you trace the damage beneath the court."',
        },
      ],
    },
    {
      kind: 'event',
      hint: 'Investigate the failed wards around the eastern practice court.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'text',
            text: 'Ren meets you outside the eastern court with Suyue, whose family has been living in one of its rooms. Suyue leads you to a wall beside the practice ground. A narrow scorch mark runs across the plaster at shoulder height.',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'worried',
            nameOverride: 'Suyue',
            text: '"This happened when the disciples were practising, senior. We were eating inside. Something struck the wall, and the bowls fell from the shelf."',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            nameOverride: 'Grower Ren',
            text: '"The steward has the houses by the granary being repaired. He is moving the families down there as they are ready. He asked us to show you this before anyone uses the court again."',
          },
          {
            kind: 'text',
            text: 'You ask them to wait outside and enter the empty practice ground. A faint barrier forms when you touch the control glyph. You press qi against it, following the pressure around its perimeter. At the wall Suyue showed you, the barrier thins into gaps between three burnt-out nodes.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Keep the court closed. I need to test the other walls."',
                children: [],
              },
            ],
          },
          {
            kind: 'text',
            text: 'You raise the flow a little further. The remaining nodes brighten as they take the missing share, and a crack opens in one of their housings. You stop before it breaks. Beneath the paving, heat has fused the metal channels along most of this side of the court.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Formation Craftsman',
            text: '"Patching the wall will leave the same weakness underneath. We need new orichalcum channels around the perimeter and fresh spirit cores to spread the load. I will measure the adjoining courts too."',
          },
          {
            kind: 'text',
            text: 'You work through the courts with the craftsman, opening each damaged housing and checking how far the failed channels extend. Suyue points out the rooms that shook during earlier practice sessions. Her account takes you to a second damaged section behind the sleeping quarters, which you add to the replacement plan.',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'worried',
            nameOverride: 'Suyue',
            text: '"Will the new disciples be sleeping there?"',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Once we have rebuilt and tested the wards. The steward can continue the house repairs while we gather what the formations need."',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            nameOverride: 'Suyue',
            text: '"I will tell the other families what you found. Thank you for coming, senior." Suyue returns to the residential hall while you collect the replacement plan from the craftsman. You take his list of cores and metal with you, leaving the practice wards shut down until the repairs can begin.',
          },
        ],
      },
    },
    {
      kind: 'collect',
      hint: `Gather 40 ${orichalcumIngot.name} for the branch ({held} held).`,
      item: orichalcumIngot.name,
      amount: 40,
    },
    {
      kind: 'collect',
      hint: `Gather 40 ${spiritCoreMap.pillarCreation.name} for the branch ({held} held).`,
      item: spiritCoreMap.pillarCreation.name,
      amount: 40,
    },
    {
      kind: 'event',
      hint: 'Deliver the materials to the craftsmen at the ravine branch.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'choice',
            choices: [
              {
                text: 'Hand over the construction materials',
                condition: {
                  kind: 'multiple',
                  conditions: [
                    { kind: 'item', item: { name: orichalcumIngot.name }, amount: 40 },
                    { kind: 'item', item: { name: spiritCoreMap.pillarCreation.name }, amount: 40 },
                  ],
                },
                children: [
                  { kind: 'removeItem', item: { name: orichalcumIngot.name }, amount: '40' },
                  {
                    kind: 'removeItem',
                    item: { name: spiritCoreMap.pillarCreation.name },
                    amount: '40',
                  },
                  {
                    kind: 'text',
                    text: 'You deliver the cores and orichalcum to the eastern court. The craftsmen have lifted the burnt channels from beneath the paving. You check their replacement plan against the damaged sections you found, then help them isolate the neighbouring wards before they start fitting the new sources.',
                  },
                ],
              },
              {
                text: `Return with the remaining materials`,
                children: [{ kind: 'exit', preventQuestStepCompletion: true }],
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'wait',
      months: 12,
      hint: 'Allow one year for the craftsmen and instructors to complete the work.',
    },
    {
      kind: 'event',
      hint: 'Return to the ravine branch when the work is complete.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'text',
            text: 'On your way to the eastern court, Suyue calls to you from the granary houses. Her child is watching disciples carry practice weapons up the steps. She joins you at the path and points out the court where you found the damaged wards.',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'pointing',
            nameOverride: 'Suyue',
            text: '"The Elder is waiting for you up there, senior. We have moved everything out of the old rooms. The steward gave us our house back before the rains."',
          },
          {
            kind: 'text',
            text: 'Suyue walks with you to the court. The new ward channels run beneath a strip of pale paving along the wall, where the scorch mark has been plastered over. You pause to sense the flow through the buried nodes before entering.',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'worried',
            nameOverride: 'Suyue',
            text: '"Will the new disciples be living up there soon? My son keeps asking if he can go and learn with them."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Has he had any lessons before?"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            nameOverride: 'Suyue',
            text: '"Only reading, with one of the women who works at the granary. I would like to speak to an instructor before we start anything else. I do not know what he is old enough to learn."',
          },
          {
            kind: 'text',
            text: 'At the court, you find the First Elder going through the rooms with an instructor. New mats lie stacked beside the doorway, ready to be carried inside. The instructor leaves the room inspection to greet you and Suyue.',
          },
          {
            kind: 'speech',
            character: firstElder.name,
            pose: 'smiling',
            text: '"Ah, {forename}. We have tested the wards with the garrison. Before we admit new disciples, I would like you to put more pressure on them. I will watch the sources while you work."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Suyue asked about lessons for her son. What will be available to the people living here?"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: firstElder.name,
            text: '"They may attend the introductory lessons. Anyone who wants to become a disciple will have to take the examination. I will have the instructor speak to the families before the first class."',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'smiling',
            nameOverride: 'Suyue',
            text: '"I will tell them, senior. Please give us some notice. The children can come easily enough, but the adults will need to arrange their work."',
          },
          {
            kind: 'speech',
            character: firstElder.name,
            text: '"Of course. Come in and speak with him now, if you have time."',
          },
          {
            kind: 'text',
            text: 'Suyue stays with the instructor while you enter the practice ground. You press qi against each section of the barrier in turn, then increase the pressure across the damaged side of the court. The new sources share the load, holding the barrier clear of the residential wall. You continue testing until the Elder has examined every node.',
          },
          { kind: 'flag', flag: strongholdDiscipleTier, value: '1', global: true },
          {
            kind: 'flag',
            flag: strongholdQuartersOpenedMonth,
            value: 'year * 12 + yearMonth - 1',
            global: true,
          },
          { kind: 'flag', flag: strongholdProjectActive, value: '0', global: true },
        ],
      },
    },
  ],
  rewards: [],
};

export const ravineDisciplesII: Quest = {
  name: 'Ravine Teaching Courts',
  description:
    'Expand the teaching courts and residences for new instructors and students. Once both courts are open, the sect admits twelve additional Outer Disciples each year. Four Core Formation Inner Disciples join at the next monthly update after completion. Construction takes one year after delivery.',
  category: 'side',
  acceptFlags: { [strongholdProjectActive]: 1 },
  abandonment: { throughStep: 4, flags: { [strongholdProjectActive]: 0 } },
  steps: [
    {
      kind: 'speakToCharacter',
      character: firstElder.name,
      hint: 'Speak with the First Elder about the work ahead.',
      event: [
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'thoughtful',
          text: '"Four free cultivators have asked to join us. They have reached Core Formation, but they have gone as far as their teachers could take them. They want access to our instruction."',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: '"What are they offering in return?"',
              children: [],
            },
          ],
        },
        {
          kind: 'speech',
          character: firstElder.name,
          text: '"They are willing to teach the younger disciples. With their help we could take more students at the branch, provided we extend the courts and build somewhere for them all to live."',
        },
        {
          kind: 'speech',
          character: firstElder.name,
          pose: 'pointing',
          text: '"They are giving a lesson in the practice court. Go and meet them. Afterwards, walk through the proposed extension together and find out what they will need for their classes."',
        },
      ],
    },
    {
      kind: 'event',
      hint: 'Watch the prospective instructors teach at the ravine practice court.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'text',
            text: 'You arrive during the lesson. A cultivator stands in the centre of the practice court while a line of students copy his footwork. Ren is sitting on a bench outside the ward. She makes space for you and points out a young woman near the end of the line.',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            nameOverride: 'Grower Ren',
            text: '"My niece, Meilin. She has been practising from a book before work. I asked if she could come today."',
          },
          {
            kind: 'text',
            text: 'As the students turn, Meilin steps across her own feet and stumbles into the person beside her. The instructor stops the line and brings her forward. Meilin pulls her sleeves down over her hands as he asks her to try again.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'examining',
            nameOverride: 'Prospective Instructor',
            text: '"Slowly. Show me where you put your weight."',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'examining',
            nameOverride: 'Meilin',
            text: '"The book says to turn on the leading foot. I thought that meant keeping it still."',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'pointing',
            nameOverride: 'Prospective Instructor',
            text: '"Let the heel rise. Watch mine." The instructor repeats the turn beside her, then moves aside for her to try. "Yes, like that. You can practise the turn on its own before adding the strike."',
          },
          {
            kind: 'text',
            text: 'When the lesson ends, Meilin goes through the turn again beside the bench. The instructor comes over to greet you, wiping sweat from his neck with a cloth.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"You have taught before?"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Prospective Instructor',
            text: '"In my home village. I took over my teacher\'s classes when he grew ill. Most of those students had practised with me for years. Here I am still finding out what everyone has learned."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"What do you want from the sect?"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'bowing',
            nameOverride: 'Prospective Instructor',
            text: '"Guidance for my first core compression. My teacher died before I reached this realm. I have bought manuals, but they disagree, and I cannot tell which instructions I can trust."',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'worried',
            nameOverride: 'Grower Ren',
            text: '"Would you still teach people like Meilin? She works with us. She could not come every day."',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Prospective Instructor',
            text: '"Yes. What days can she come? A few of the others work in the fields too. We could arrange a class for them together."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Work out the times with the families. I will speak to the Elder about your own instruction."',
                children: [],
              },
            ],
          },
          {
            kind: 'text',
            text: 'The other three cultivators join you as Ren calls Meilin over to discuss which mornings she can spare. One of the instructors brings the extension plan. He points out an unused practice ground beyond the eastern court and asks you to examine its barrier.',
          },
          {
            kind: 'text',
            text: 'Once the students have left, the four cultivators take you beyond the restored eastern court to an unused practice ground within the proposed extension. Each takes a turn directing a technique into its old barrier. The ward holds against individual strikes, but when two land together its light contracts towards the nearest source. You catch the escaping force in your qi before it reaches the benches.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            pose: 'pointing',
            nameOverride: 'Prospective Instructor',
            text: '"We tried this ground while the eastern court was occupied. We had to stop. If we can restore it, we could teach here while the other classes practise."',
          },
          {
            kind: 'text',
            text: 'You examine the source with the craftsmen. Its channels narrow where the proposed new courts would branch off. Enlarging them alone would force more qi through cores that are already working at their limit.',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Build separate barriers for the teaching courts. Use Life Flourishing cores at the shared supply and orichalcum for the new channels. We need enough capacity for the instructors to practise here too."',
                children: [],
              },
            ],
          },
          {
            kind: 'text',
            text: 'The instructors show you where they need room to demonstrate their techniques. You test the distance from each position to the proposed barrier while the craftsmen mark the source housings. With those settled, they can calculate the materials for the expanded formation.',
          },
        ],
      },
    },
    {
      kind: 'collect',
      hint: `Gather 60 ${orichalcumIngot.name} for the branch ({held} held).`,
      item: orichalcumIngot.name,
      amount: 60,
    },
    {
      kind: 'collect',
      hint: `Gather 30 ${spiritCoreMap.lifeFlourishing.name} for the branch ({held} held).`,
      item: spiritCoreMap.lifeFlourishing.name,
      amount: 30,
    },
    {
      kind: 'event',
      hint: 'Deliver the materials to the craftsmen at the ravine branch.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'choice',
            choices: [
              {
                text: 'Hand over the construction materials',
                condition: {
                  kind: 'multiple',
                  conditions: [
                    { kind: 'item', item: { name: orichalcumIngot.name }, amount: 60 },
                    {
                      kind: 'item',
                      item: { name: spiritCoreMap.lifeFlourishing.name },
                      amount: 30,
                    },
                  ],
                },
                children: [
                  { kind: 'removeItem', item: { name: orichalcumIngot.name }, amount: '60' },
                  {
                    kind: 'removeItem',
                    item: { name: spiritCoreMap.lifeFlourishing.name },
                    amount: '30',
                  },
                  {
                    kind: 'text',
                    text: 'You deliver the cores and orichalcum to the unused practice ground. The craftsmen have exposed its old supply channels. With the instructors keeping the ground clear, you drain the remaining qi from each branch so the craftsmen can remove the inadequate sources and begin fitting the new housings.',
                  },
                ],
              },
              {
                text: `Return with the remaining materials`,
                children: [{ kind: 'exit', preventQuestStepCompletion: true }],
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'wait',
      months: 12,
      hint: 'Allow one year for the craftsmen and instructors to complete the work.',
    },
    {
      kind: 'event',
      hint: 'Return to the ravine branch when the work is complete.',
      event: {
        location: demonicStrongholdName,
        steps: [
          {
            kind: 'text',
            text: "You find Meilin sitting outside the new teaching court with a book across her knees. She recognises you and stands, keeping a finger between the pages. From inside comes the instructor's voice, followed by the scuff of students moving together.",
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'smiling',
            nameOverride: 'Meilin',
            text: '"Senior. Have you come for the lesson? I am waiting for the next one. We changed our mornings after the harvest."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"How have you been getting on?"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            pose: 'smiling',
            nameOverride: 'Meilin',
            text: '"Better with someone to ask. I brought him my book. There were whole exercises missing between the pictures, and I had been trying to go straight from one to the next."',
          },
          {
            kind: 'text',
            text: 'The lesson ends and students spill out around you. Their instructor beckons you into the court, where the First Elder is sitting beside a stack of manuals. A second set lies open on the table, covered in annotations.',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Prospective Instructor',
            text: '"The Elder has been going through my preparations with me. I have some work to do before I attempt the compression."',
          },
          {
            kind: 'speech',
            character: firstElder.name,
            pose: 'thoughtful',
            text: '"He has learned from several different methods. We have been separating them so he can practise one consistently. I will examine him again before he leaves for an altar."',
          },
          {
            kind: 'choice',
            choices: [
              {
                text: '"Have all four decided to join?"',
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: firstElder.name,
            pose: 'smiling',
            text: '"Yes. Their admission will be entered in the next register. They will have the standing of Inner Disciples and teach here while continuing their own cultivation."',
          },
          {
            kind: 'speech',
            character: genericMaleCultivator.name,
            nameOverride: 'Prospective Instructor',
            text: '"We have divided the classes between us. I will keep the morning group. Meilin, are the others coming?"',
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator.name,
            nameOverride: 'Meilin',
            text: '"They are washing before they come up. Ren had us pulling roots."',
          },
          {
            kind: 'text',
            text: "Meilin lays her book beside the instructor's notes. At the doorway, Ren lets two late students hurry past before coming over to you.",
          },
          {
            kind: 'speech',
            character: genericFemaleCultivator2.name,
            nameOverride: 'Grower Ren',
            text: '"I sent them as soon as we finished. Next time we will start earlier."',
          },
          {
            kind: 'speech',
            character: firstElder.name,
            pose: 'smiling',
            text: '"Stay for the lesson if you have time, {forename}. Afterwards I would like to hear what you think of their teaching."',
          },
          {
            kind: 'text',
            text: 'You sit beside Ren as the instructor calls the class together. Meilin takes her place among the students, leaving her book open on the table within reach of you.',
          },
          { kind: 'flag', flag: strongholdDiscipleTier, value: '2', global: true },
          {
            kind: 'flag',
            flag: strongholdTeachingOpenedMonth,
            value: 'year * 12 + yearMonth - 1',
            global: true,
          },
          { kind: 'flag', flag: strongholdProjectActive, value: '0', global: true },
        ],
      },
    },
  ],
  rewards: [],
};
