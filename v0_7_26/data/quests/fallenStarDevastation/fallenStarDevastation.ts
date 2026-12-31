import { getCompanionCombatVfx } from '../../../util/getCompanionCombatVfx';
import { EnemyEntity, Quest } from '../../../types';
import { ziLiang } from '../../characters/ziLiang/ziLiang';
import {
  fallenStarDevastation_step2Complete,
  fallenStarDevastation_step3Complete,
  fallenStarQuestCompletedFlag,
} from './questFlags';
import { xiDianOutpostRuinsName } from '../../locations/locationNames';
import { gravitationalAnomaly } from '../../monsters/fallenStar/gravitationalAnomaly';
import { stellarFragment } from '../../monsters/fallenStar/stellarFragment';
import { prismaticComet } from '../../monsters/fallenStar/prismaticComet';
import { starEater } from '../../monsters/fallenStar/starEater';
import { grandGemShard } from '../../items/pillarShards/pc/absorbers/fallenStar/grandCoreGem';
import { traderII } from '../../characters/traders/traderII';
import { genericWoman } from '../../characters/genericWoman';
import { madamLou } from '../../characters/madamLou';
import { genericOldMan5 } from '../../characters/genericOldMan5';
import { starRaiders } from '../../characters/starRaiders/starRaiders';
import { separatorLeft } from '../../items/pillarShards/pc/channelling/jadeMine/separatorLeft';
import { separatorRight } from '../../items/pillarShards/pc/channelling/jadeMine/separatorRight';
import { tr } from '../../../util/translation';

const earlyFragment: EnemyEntity = {
  ...stellarFragment,
  realmProgress: 'Early',
};

const ziLiangName = ziLiang.name;

export const fallenStarDevastation: Quest = {
  name: 'Embers of the Firmament',
  category: 'side',
  rewards: [],
  description:
    'A star has fallen from the heavens, devastating Xidian Outpost. Zi Liang has reached out for your help as firmament beasts pour through the tear in reality, threatening to consume what remains of the settlement and its people.',
  steps: [
    {
      kind: 'event',
      hint: "Respond to Zi Liang's urgent message",
      event: {
        location: xiDianOutpostRuinsName,
        steps: [
          {
            kind: 'text',
            text: 'As you approach Xidian Outpost, the familiar silhouette of the settlement is transformed. Where once stood an orderly cluster of buildings at the crossroads, now looms a scene of devastation. Half the outpost lies in ruins, buildings reduced to splintered timber and scattered stone. The air hangs heavy with ash and something else, a subtle wrongness that makes your qi ripple uneasily within your meridians.',
          },
          {
            kind: 'text',
            text: 'Above the wreckage, the sky itself appears wounded. A fissure of pulsing light stretches across the heavens, its edges frayed like torn silk. Occasional motes of celestial energy drift downward, each sparking and crackling as it touches the mortal realm.',
          },
          {
            kind: 'text',
            text: 'Through the haze, you spot a lone figure standing amid the destruction. His shoulders are slumped with exhaustion, but his stance remains vigilant. Even at this distance, you recognize Zi Liang. His normally pristine attire is torn and stained, a makeshift bandage wrapped around his left arm glistens with fresh blood. As he turns and spots you, relief breaks across his weathered features.',
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'smiling',
            text: `"You came! Thank the heavens, I feared my message might not reach you in time."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `"What happened here?"`,
                children: [
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'serious',
                    text: `"Two nights ago, the sky split open. A star fell... no, it crashed, right into the heart of the outpost. We had no warning, no time to prepare."`,
                  },
                  {
                    kind: 'text',
                    text: 'He gestures toward the epicentre of the destruction, where a crater now exists where the central market once stood. At its center, something pulses with an unearthly glow, half-buried in the scorched earth.',
                  },
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'worried',
                    text: `"The initial impact killed dozens instantly. Buildings collapsed, fires spread. But that was just the beginning. When the dust settled, the... things began emerging from the fallen star. But this one is different. The beasts haven't stopped, or even slowed. They keep coming."`,
                  },
                  {
                    kind: 'text',
                    text: 'His voice cracks as he continues, exhaustion evident in every word.',
                  },
                ],
              },
              {
                text: `"Are you injured?"`,
                children: [
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'weary',
                    text: `"This? It's nothing."`,
                  },
                  {
                    kind: 'text',
                    text: 'He glances at the bloodied bandage on his arm, then winces as he tries to straighten his posture.',
                  },
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'weary',
                    text: `"One of those... star beasts... its touch burns like nothing I've felt before. Not just flesh, but it sears into your meridians, disrupts your qi circulation. I've managed to stabilize it with what little medical supplies remained in the guard post, but..."`,
                  },
                  {
                    kind: 'text',
                    text: 'He shakes his head, refusing to dwell on his own condition.',
                  },
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'serious',
                    text: `"A star fell from the heavens, crashing directly into the outpost. The impact alone destroyed half the settlement, but worse followed. These firmament beasts, they've been pouring through the tear in reality ever since, hunting down survivors. And they haven't slowed in arrival, unlike other stars. Something is different about this one."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'weary',
            text: `"I've been fighting without rest, helping survivors escape when possible. But they keep coming, and I... I'm reaching my limit. We've had a few other cultivators join us, even together we're not strong enough to push beasts like this back."`,
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'worried',
            text: `"There are still people trapped in the eastern quarter. Merchants, families with children. If these creatures reach them..."`,
          },
          {
            kind: 'text',
            text: 'A distant scream pierces the air, followed by a sound like shattering glass and a flash of prismatic light from beyond a collapsed storehouse.',
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'startled',
            text: `"They're coming again. Please, {forename}, I need your help. We must clear a path to the eastern quarter and evacuate the survivors before they are overwhelmed. I fear this is only the beginning."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Agree to help Zi Liang',
                children: [
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'serious',
                    text: `"Thank you. Let's move quickly, the path ahead is blocked by some of the smaller fragments. We'll need to deal with them first, then push through to the eastern quarter."`,
                  },
                  {
                    kind: 'text',
                    text: 'He draws his blade, its edge glowing faintly with the last reserves of his qi.',
                  },
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'stern',
                    text: `"Be careful. These aren't like normal spirit beasts. They're twisted, evil. Their very presence warps reality, and their attacks can disrupt your qi flow. We must stay focused and work together."`,
                  },
                ],
              },
              {
                text: 'Decline for now',
                children: [
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'worried',
                    text: `"I... understand. This is beyond anything we've faced before. But please, don't delay too long. Lives hang in the balance, and I don't know how much longer I can hold them back alone."`,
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
    },
    {
      kind: 'event',
      hint: 'Clear a path to the eastern quarter',
      completionCondition: fallenStarDevastation_step2Complete,
      event: {
        location: xiDianOutpostRuinsName,
        steps: [
          {
            kind: 'teamUp',
            character: ziLiangName,
          },
          {
            kind: 'text',
            text: "You and Zi Liang pick your way through the ruined outpost, stepping over fallen beams and shattered tiles. The devastation is total, not a single structure stands untouched. Here and there, personal belongings lie scattered: a child's toy, a merchant's ledger, remnants of lives upended in an instant.",
          },
          {
            kind: 'text',
            text: 'As you round a corner, the air before you shimmers and distorts. Three crystalline entities hover in your path, each pulsing with inner light. They appear almost like fragments of the tear in the sky above, their edges jagged and their forms constantly shifting between solid and ethereal.',
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'serious',
            text: `"Stellar Fragments, the weakest of the firmament beasts, but still dangerous. Their touch can sear through flesh and disrupt qi. Be careful not to let them surround you."`,
          },
          {
            kind: 'combat',
            enemies: [earlyFragment, earlyFragment, earlyFragment],
            victory: [
              {
                kind: 'text',
                text: 'The final fragment shatters with a sound like breaking glass, its crystalline form dispersing into motes of light that fade into the air. Unlike normal spirit beasts, no corpse remains. Only a faint residue of celestial energy that tingles against your skin.',
              },
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'serious',
                text: `"Well fought. These smaller ones are manageable, at least. But they're just splinters broken off from the larger entities."`,
              },
              {
                kind: 'text',
                text: 'He kneels briefly to examine the fading residue, his expression grim.',
              },
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'thoughtful',
                text: `"Every cultivator knows of the firmament, the endless sea of energy from which our reality was formed. But to see pieces of it manifest like this... it's unnatural. A violation of the boundary between realms."`,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: 'The fragments encircle you, their crystalline bodies pulsing with increasing intensity. The air around you warps and bends, reality itself seeming to thin under their influence. Your techniques falter as meridians burn with foreign energy, forcing you to retreat.',
              },
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'shouting',
                text: `"Fall back! Their resonance is too strong when they coordinate! We'll find another path!"`,
              },
              {
                kind: 'exit',
              },
            ],
          },
          {
            kind: 'text',
            text: 'As you press forward, the ground beneath your feet begins to tremble. Ahead, a section of the path seems to warp and twist, gravity itself bending around a hovering entity that radiates malevolent intent. Unlike the fragments, this creature possesses a more defined form. A swirling vortex of darkness studded with points of light, like a miniature galaxy condensed into a predatory form.',
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'startled',
            text: `"A Gravitational Anomaly! These are far more dangerous, they manipulate the weight and flow of everything around them. Many of the collapsed buildings fell not from the impact, but from these creatures doing their thing."`,
          },
          {
            kind: 'combat',
            enemies: [{ ...gravitationalAnomaly, realmProgress: 'Early' }],
            victory: [
              {
                kind: 'text',
                text: 'Your final strike pierces the core of the anomaly, causing its form to collapse in upon itself. For a terrifying moment, the air around it contorts violently, pulling debris and dust into a miniature maelstrom. Then, with a thunderous implosion, the entity vanishes, leaving behind a perfect sphere of compressed matter that quickly crumbles to dust.',
              },
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'weary',
                text: `"That was too close. Heavens, what is going on here? Fallen stars are deadly, but they usually don't spawn for this long or with these numbers. Something is wrong with this one."`,
              },
              {
                kind: 'text',
                text: 'He points toward the eastern quarter, now visible through the ruins.',
              },
              {
                kind: 'speech',
                character: ziLiangName,
                text: `"Look there, the merchant guild hall. It's still partially standing, and I've been directing survivors to shelter within. But something larger has been circling it, hunting them. We need to reach them before it breaks through the protective formations."`,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "The Gravitational Anomaly pulses with dark energy, and suddenly your body feels as though it weighs a thousand times more. You collapse to your knees, unable to move as your bones creak under the impossible pressure. Just as darkness threatens to claim your vision, Zi Liang drags you backward, out of the creature's influence.",
              },
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'shouting',
                text: `"We can't face that one directly yet! It's too powerful in confined spaces. We need to find another approach!"`,
              },
              {
                kind: 'exit',
              },
            ],
          },
          {
            kind: 'text',
            text: 'The path to the eastern quarter now lies open, though the sounds of destruction and otherworldly shrieks echo from all directions. As you approach the partially collapsed guild hall, you see makeshift barricades erected around its entrance. Fearful faces peer out from windows covered with hastily scrawled protective talismans.',
          },
          {
            kind: 'text',
            text: 'But hovering above the building, circling with predatory patience, is a much larger entity. Unlike the others, this one blazes with chromatic fire, its form resembling a comet with a corona of flame-like appendages that scorch the air around it. Each pass it makes leaves a trail of reality-bending distortion in its wake.',
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'serious',
            text: `"A Prismatic Comet... the most aggressive of the smaller firmament beasts. It's been trying to break through to the survivors since dawn. The wards are failing, we need to draw it away and defeat it before it notices us and attacks the hall directly."`,
          },
          {
            kind: 'combat',
            enemies: [{ ...prismaticComet, realmProgress: 'Early' }],
            victory: [
              {
                kind: 'text',
                text: 'The Prismatic Comet shrieks with a sound that seems to come from beyond reality itself as your combined assault finally penetrates its blazing core. Its form destabilizes, magnificent colors bleeding out like watercolors in rain. With a final flash of blinding light, it detonates, not with heat, but with a wave of pure firmament qi that washes over the surroundings, momentarily causing the mundane world to become translucent in a sickening display of colors.',
              },
              {
                kind: 'text',
                text: 'As reality reasserts itself, you notice a small, crystalline shard among the dissipating energies. A piece of the fallen star, still radiating celestial power.',
              },
              {
                kind: 'addItem',
                item: {
                  name: grandGemShard.name,
                },
                amount: '1',
              },
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'stern',
                text: `"Hey! Eyes off the treasure. That thing is probably more valuable than this whole place, but right now our priority is the survivors."`,
              },
              {
                kind: 'flag',
                flag: fallenStarDevastation_step2Complete,
                value: '1',
                global: true,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "The Prismatic Comet's assault is relentless, waves of chromatic energy washing over you, each pulse distorting your perception and burning through your protective qi. As your defences crumble, Zi Liang pulls you behind a fallen wall, barely escaping the creature's notice.",
              },
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'weary',
                text: `"We need to retreat and recover our strength. That beast is too powerful to face head-on in our current state. Let's recuperate, then we can try to challenge it again."`,
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Evacuate the survivors from the eastern quarter',
      completionCondition: fallenStarDevastation_step3Complete,
      event: {
        location: xiDianOutpostRuinsName,
        steps: [
          {
            kind: 'text',
            text: 'You and Zi Liang rush to the guild hall. The survivors inside, merchants, travelers, and local families, regard you with a mixture of relief and lingering terror. Children huddle against their parents, eyes wide with experiences no child should endure. Elders sit in silence, their weathered faces marked by fresh grief.',
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'serious',
            text: `"We've cleared a path to the western road. If we move quickly, we can escort everyone to safety before more beasts arrive from the star."`,
          },
          {
            kind: 'text',
            text: 'An older merchant steps forward, his once-fine robes now tattered and stained with soot.',
          },
          {
            kind: 'speech',
            character: traderII.name,
            pose: 'bowing',
            text: `"Cultivator Zi Liang, your bravery has been our only hope these past days. But Madame Luo is still missing, she went to retrieve medicine for the wounded from her shop near the central market. That was hours ago."`,
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'startled',
            text: `"The central market? That's... right at the impact site. It's too dangerous, what could possibly have possessed her to venture so deep into the devastation?"`,
          },
          {
            kind: 'text',
            text: 'A young woman clutching a bleeding arm speaks up, her voice barely above a whisper.',
          },
          {
            kind: 'speech',
            character: genericWoman.name,
            pose: 'sad',
            text: `"Please... she went because of me. Because I was injured. She said her special remedy could prevent the corruption from spreading."`,
          },
          {
            kind: 'text',
            text: "You notice the woman's wound has an unusual quality, the edges glimmer with the same unearthly light as the firmament beasts, and the veins around it pulse with an internal glow that is slowly spreading up her arm.",
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'serious',
            text: `Zi Liang's eyes meet yours. "We've seen this before, contact with the beasts sometimes leaves this contamination. It spreads slowly but eventually reaches the heart and... changes the victim. If Madame Luo has the remedy, we need to find her. But the market is crawling with firmament beasts. We can't risk the survivors' lives."`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: 'Suggest evacuating the survivors while searching for Madame Luo',
                children: [
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'thoughtful',
                    text: `"That's sensible. I can guide the survivors along the cleared path while you search for Madame Luo. But be warned, the center of the impact is... it's not like anything you've seen before. Reality itself is thin there, and the largest of the firmament beasts guards the fallen star."`,
                  },
                  {
                    kind: 'text',
                    text: 'He looks at you with genuine concern.',
                  },
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'stern',
                    text: `"If you encounter any of the larger beasts, do not engage it directly. Even senior cultivators have been consumed by such entities. Find Madame Luo and retreat immediately, if she's still alive."`,
                  },
                ],
              },
              {
                text: 'Insist on evacuating everyone first for safety',
                children: [
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'thoughtful',
                    text: `"You're right. More lives could be lost if we delay the evacuation. And yet..."`,
                  },
                  {
                    kind: 'text',
                    text: 'He looks at the injured woman, whose breathing has become increasingly laboured.',
                  },
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'worried',
                    text: `"Without Madame Luo's remedy, the corruption will claim her before we reach the next settlement. And if what I've seen of these contaminations holds true, she won't simply die, she'll become a vessel for further corruption."`,
                  },
                  {
                    kind: 'text',
                    text: 'After a moment of internal struggle, he nods decisively.',
                  },
                  {
                    kind: 'speech',
                    character: ziLiangName,
                    pose: 'worried',
                    text: `"I'll begin the evacuation. But we can't abandon Madame Luo or this woman to their fates. I'll guide these people to safety along the path we've cleared, while you search for Madame Luo near the impact site. But please, be cautious, the closer to the core of the star is where the most dangerous of the star beasts will be."`,
                  },
                ],
              },
            ],
          },
          {
            kind: 'clearCharacter',
          },
          {
            kind: 'text',
            text: "The survivors gather their meagre belongings and prepare to move out under Zi Liang's protection. As they file past you, their faces reflect a mixture of gratitude and lingering fear. Children stare with eyes that have aged years in days, and elders bow with a reverence normally reserved for legendary saviours.",
          },
          {
            kind: 'text',
            text: 'With the evacuation underway, you turn toward the heart of the devastation. The central market, or what remains of it, lies before you. The closer you get to the impact site, the more distorted reality becomes. Buildings appear stretched or compressed, colors seem wrong, and occasionally, objects hover briefly before crashing down with unnatural force.',
          },
          {
            kind: 'text',
            text: 'In the center of what was once the market square, a crater yawns, but not merely a depression in the earth. It appears more like a wound in reality itself, the edges rippling like disturbed water. At its center, partially embedded in the ground, is a large crystalline mass that pulses with inner light, each beat sending waves of distortion through the surrounding area.',
          },
          {
            kind: 'text',
            text: 'Above it is something else entirely. A <shard>shard</shard> of something... indescribable, seemingly partially embedded in the star itself. It hurts your mind to look at, the edges of your vision blurring and warping as if reality itself is trying to reject the sight. You shake your head, and turn your attention to the true threat.',
          },
          {
            kind: 'text',
            text: "Circling this fallen star is a massive entity unlike the others you've encountered. Seemingly a walking fragment of the star itself, its form jagged with crystalline protrusions and blazing, malevolent eyes. Every time it moves, the air around it distorts, creating ripples of energy that warp the ground and sky alike. It seems to be feeding off the star's energy, growing larger and more powerful with each pulse.",
          },
          {
            kind: 'text',
            text: 'At the edge of the crater, half-collapsed but still recognizable, is a small apothecary shop. A faint light flickers inside, someone is there. You can see only one path forward, and it is through the beast itself.',
          },
          {
            kind: 'combat',
            enemies: [{ ...starEater, realmProgress: 'Early' }],
            victory: [
              {
                kind: 'text',
                text: 'The Star Eater releases a silent scream as your final technique strikes true, the sound felt not in your ears but resonating painfully within your meridians. Its form collapses inward like a dying sun, compressing to a brilliant point of light before exploding outward in a wave of pure firmament energy.',
              },
              {
                kind: 'text',
                text: 'As the entity dissipates, reality around you seems to stabilize slightly. The wild fluctuations in gravity and light diminish, though the tear above the impact site continues to pulse ominously.',
              },
              {
                kind: 'text',
                text: "Quickly, before more of its ilk can spawn, you make your way to the apothecary shop. Inside, you find a woman frantically gathering herbs and bottles into a small bag. She startles at your entrance but relaxes slightly upon realizing you're not a beast.",
              },
              {
                kind: 'speech',
                character: madamLou.name,
                text: `"A cultivator? Thank the heavens. I've nearly finished preparing the remedy for those afflicted by the star-sickness. Just need to..."`,
              },
              {
                kind: 'text',
                text: 'Her words trail off as the building around you groans ominously. Through the broken roof, you can see the tear in the sky widening, pulsing with increased intensity.',
              },
              {
                kind: 'speech',
                character: madamLou.name,
                pose: 'offering',
                text: `"No time left. Here, take this, it will slow the corruption and may save those already touched by the firmament."`,
              },
              {
                kind: 'text',
                text: 'She presses a small pouch of medicine into your hands, her own fingers stained with luminescent residue from her work.',
              },
              {
                kind: 'speech',
                character: madamLou.name,
                text: `"Now we must flee. The star's fall was just the beginning, I've been watching the tear and it grows wider by the hour. Soon, things will come through that no mortal or cultivator can face."`,
              },
              {
                kind: 'flag',
                flag: fallenStarDevastation_step3Complete,
                value: '1',
                global: true,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "The Star Eater's assault transcends physical damage, each strike not only tears at your flesh but seems to unravel the very patterns of qi within your meridians. As your consciousness begins to fade, you feel yourself being dragged away from the crater, a voice urgently calling your name from what seems like a great distance.",
              },
              {
                kind: 'exit',
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Regroup with Zi Liang and the survivors',
      event: {
        location: xiDianOutpostRuinsName,
        steps: [
          {
            kind: 'text',
            text: 'You and Madame Luo make your way from the devastated center of Xidian Outpost, the ground trembling beneath your feet as the tear in reality continues to widen above. The fallen star pulses with increasing frequency, each beat sending visible waves of distortion through the air around you.',
          },
          {
            kind: 'text',
            text: "At the outskirts of the settlement, you find Zi Liang and the survivors gathered at a safe distance. Madame Luo immediately rushes to the injured woman, administering her remedy with practised hands. The unearthly glow in the woman's veins dims noticeably within moments.",
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'smiling',
            text: `"You made it! When that last explosion of energy washed over us, I feared the worst."`,
          },
          {
            kind: 'text',
            text: 'His relief is palpable, but short-lived as he turns to gaze back at what remains of Xidian Outpost. The tear in the sky has grown alarmingly, and new shapes can be seen moving within the distortion, larger and more complex than those that came before.',
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'weary',
            text: `"We've saved who we could, but Xidian Outpost is lost. These entities... they're not just destroying buildings and people. They're unravelling the very fabric of our realm where the star struck."`,
          },
          {
            kind: 'text',
            text: 'An elderly scholar among the survivors steps forward, his hands trembling as he points to the tear in the sky.',
          },
          { kind: 'setMultiCharacter', left: [ziLiangName], right: [genericOldMan5.name] },
          {
            kind: 'speech',
            character: genericOldMan5.name,
            pose: 'worried',
            text: `"In ancient texts, I read of such occurrences, where the fallen star persisted beyond its initial impact. It is said the firmament beasts did eventually stop coming once the star itself was dismantled, but something remained, warping the beasts of the land into something far more dangerous."`,
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'startled',
            text: `"More dangerous? How could they be more dangerous than this?"`,
          },
          {
            kind: 'speech',
            character: genericOldMan5.name,
            pose: 'shrugging',
            text: `The scholar shrugs. "Twisted. Different. More... vicious. But it was written that was the aftermath only once the star itself was destroyed. Without doing that first I fear the beasts will never stop coming."`,
          },
          { kind: 'clearCharacter' },
          {
            kind: 'text',
            text: "As if in response to these words, a pulse of energy emanates from the tear, so powerful that even at this distance, you feel your meridians resonate painfully. In the distance, new and larger shapes begin to descend from the rift, entities that dwarf those you've already faced.",
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'serious',
            text: `"We need to move these people further away, to the nearest settlement that can take them in. And then... then we must spread word of what's happened here. If more stars fall, if more tears open-"`,
          },
          {
            kind: 'text',
            text: 'Before he can finish his sentence, a thunderclap splits the air and then suddenly you are surrounded by cultivators quietly stowing a multitude of transport devices. Each one a peak Pillar Creation cultivator, their robes billowing in the wind as they survey the devastation.',
          },
          { kind: 'setMultiCharacter', left: [ziLiangName], right: [starRaiders[0].name] },
          {
            kind: 'speech',
            character: starRaiders[0].name,
            pose: 'smiling',
            text: `"Looks like we arrived just in time, the star still feels strong. I can feel the power from over here." He turns to you, clasping his hands in a formal greeting. "Are there any raids in progress? I wouldn't want to step on any toes here."`,
          },
          { kind: 'speech', character: ziLiangName, pose: 'startled', text: `"Not yet, we-"` },
          {
            kind: 'speech',
            character: starRaiders[0].name,
            text: `"Fantastic!" The man cuts him off, his eyes gleaming with excitement. "Then let's get in there. We can dismantle the star and take whatever we find inside. I can feel the power radiating from it, this is going to be a good haul." Pointing at you, he adds, "You were here first, you have the right. We'll follow your lead. Let's destroy this thing."`,
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'shrugging',
            text: `You turn to Zi Liang, and he shrugs. "Go for it, I need to get these people to safety anyway. The sooner we stop this, the safer the world will be."`,
          },
          { kind: 'clearCharacter' },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Destroy the fallen star with the star raiders',
      completionCondition: fallenStarQuestCompletedFlag,
      event: {
        location: xiDianOutpostRuinsName,
        steps: [
          {
            kind: 'setMultiCharacter',
            left: [starRaiders[0].name, starRaiders[1].name, starRaiders[4].name],
            right: [starRaiders[2].name, starRaiders[3].name],
          },
          {
            kind: 'speech',
            character: starRaiders[0].name,
            pose: 'shouting',
            text: `"Excellent! Brothers and sisters, form up. We follow this cultivator into the breach!"`,
          },
          {
            kind: 'text',
            text: 'The star raiders, six in total, gather around you. Their cultivation bases pulse with synchronized energy, a combined power that shakes the sky. They carry specialized tools, crystalline picks and resonant hammers, designed for star harvesting, and are surrounded in a dazzling display of activated artefacts and protective talismans.',
          },
          {
            kind: 'speech',
            character: starRaiders[2].name,
            text: `"I've raided seventeen fallen stars in my time, but this one... something feels off about it. The tear is much larger than usual."`,
          },
          {
            kind: 'speech',
            character: starRaiders[0].name,
            pose: 'smiling',
            text: `"All the more reason to dismantle it quickly. The longer it remains, the more beasts it will spawn. Ready yourselves!" He turns to you, gesturing forward with a confident grin. "Lead the way, {brother/sister}. We'll follow your lead."`,
          },
          {
            kind: 'text',
            text: 'You lead the raiders back toward the impact site. The devastation looks even worse than before, buildings that were merely damaged now lie in complete ruin, and the ground itself has developed strange crystalline veins that pulse with unearthly light. As you approach the crater, the one of the raiders holds up a hand, signaling the group to halt.',
          },
          {
            kind: 'speech',
            character: starRaiders[1].name,
            pose: 'worried',
            text: `"Wait. Something's different. The beasts... they're behaving strangely."`,
          },
          {
            kind: 'text',
            text: 'Looking ahead, you see a group of stellar fragments hovering around the fallen star. Unlike the aggressive entities you encountered earlier, these move with an almost lethargic rhythm, circling the crater without purpose.',
          },
          {
            kind: 'speech',
            character: starRaiders[3].name,
            pose: 'thoughtful',
            text: `"They seem... weaker somehow. Less aggressive. Usually, they'd have sensed us by now and attacked."`,
          },
          {
            kind: 'speech',
            character: starRaiders[0].name,
            text: `"Perhaps it's because you already killed the Star Eater earlier? Maybe the star is losing energy."`,
          },
          {
            kind: 'speech',
            character: starRaiders[4].name,
            text: `"Or maybe it's that strange shard embedded in it. Have you ever seen anything like that before, Xiu?"`,
          },
          {
            kind: 'speech',
            character: starRaiders[0].name,
            text: `"No, and I don't care to speculate now. We have a job to do. The beasts being weaker just means this will be easier than expected. Any who dawdle forfeit their share of the haul!"`,
          },
          {
            kind: 'text',
            text: 'As one the group let out exuberant cries and begin to unleash their qi. A storm swirls overhead as a column of petals bursts from a talisman. Weapons hammer into being and stars fill the air as the cacophony of techniques is unleashed.',
          },
          {
            kind: 'speech',
            character: starRaiders[0].name,
            pose: 'shouting',
            text: `"Forward! Strike as one!"`,
          },
          { kind: 'clearCharacter' },
          {
            kind: 'choice',
            choices: [
              {
                text: 'We strike together!',
                children: [
                  {
                    kind: 'combat',
                    enemies: [
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                    ],
                    playerBuffs: starRaiders.slice(0, 6).map((character) => ({
                      ...character.followInteraction!.buff,
                      companionId: character.name,
                      vfx: getCompanionCombatVfx(character, character.followInteraction?.buff),
                      name: `${character.displayName ?? character.name}'s Aid`,
                      displayName: tr("{name}'s Aid", {
                        name: character.displayName ?? character.name,
                      }),
                      icon: character.portrait,
                      combatImage: {
                        position: 'companion',
                        image: character.image,
                      },
                    })),
                    victory: [
                      {
                        kind: 'text',
                        text: 'The raiders rush forward as one, their techniques blending with yours into a devastating assault. The stellar fragments shatter under the combined onslaught.',
                      },
                      {
                        kind: 'text',
                        text: 'The last fragments dissolve into fading light, leaving the path to the fallen star clear.',
                      },
                    ],
                    defeat: [
                      {
                        kind: 'text',
                        text: "The horde of stellar fragments proves too numerous, their coordinated attacks overwhelming even with the star raiders' assistance. As your defences falter, the lead raider calls for retreat.",
                      },
                      {
                        kind: 'speech',
                        character: starRaiders[0].name,
                        pose: 'shouting',
                        text: `"Fall back! Something's wrong here, these fragments should be weakened, not strengthened! We need to regroup and reassess!"`,
                      },
                      {
                        kind: 'text',
                        text: 'The raiders form a protective formation around you as you all withdraw to a safer distance from the crater.',
                      },
                      {
                        kind: 'speech',
                        character: starRaiders[0].name,
                        text: `"We'll try again when we've recovered. That star isn't going anywhere, and neither are we."`,
                      },
                      {
                        kind: 'exit',
                      },
                    ],
                  },
                ],
              },
              {
                text: "I'd rather face this alone.",
                children: [
                  {
                    kind: 'combat',
                    enemies: [
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                      earlyFragment,
                    ],
                    victory: [
                      {
                        kind: 'text',
                        text: 'You move alone, drawing the fragments toward you while the raiders watch from behind. Your techniques strike true, shattering the stellar fragments one by one.',
                      },
                      {
                        kind: 'text',
                        text: 'The last fragment fades, and the fallen star lies waiting, unguarded.',
                      },
                      {
                        kind: 'speech',
                        character: starRaiders[0].name,
                        pose: 'smiling',
                        text: `"Well now... looks like we underestimated this cultivator. That took guts, and skill."`,
                      },
                      {
                        kind: 'speech',
                        character: starRaiders[3].name,
                        pose: 'smiling',
                        text: `"Truly impressive. Most cultivators would not dare face stellar fragments alone..."`,
                      },
                      {
                        kind: 'speech',
                        character: starRaiders[5].name,
                        pose: 'smiling',
                        text: `"You earned every bit of that star's power..."`,
                      },
                    ],
                    defeat: [
                      {
                        kind: 'text',
                        text: 'Alone against so many fragments, your defences eventually falter. The lead raider moves to cover your retreat.',
                      },
                      {
                        kind: 'speech',
                        character: starRaiders[0].name,
                        pose: 'shouting',
                        text: `"Fall back! Even the strongest cultivator knows when to retreat!"`,
                      },
                      {
                        kind: 'text',
                        text: 'You withdraw together with the raiders to a safer distance from the crater.',
                      },
                      {
                        kind: 'speech',
                        character: starRaiders[0].name,
                        text: `"Rest and recover. The star isn't going anywhere."`,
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
          {
            kind: 'text',
            text: 'The lead raider approaches the fallen star, circling it cautiously. Up close, the celestial object is even more impressive, a mass of crystalline material roughly the size of a small house, pulsing with inner light that shifts through colors you have no names for.',
          },
          {
            kind: 'text',
            text: "But what draws everyone's attention is the strange <shard>shard</shard> embedded in its side. Unlike the star's brilliant glow, the <shard>shard</shard> seems to absorb light, its edges so sharp they appear to cut into reality itself. Looking at it directly causes your vision to blur and your thoughts to scatter.",
          },
          {
            kind: 'speech',
            character: starRaiders[0].name,
            pose: 'pointing',
            text: `"Careful around that... whatever it is. Focus on the star itself. Standard extraction pattern. Three, Two, One... Begin!"`,
          },
          {
            kind: 'text',
            text: 'The raiders position themselves around the fallen star, their specialized tools beginning to glow with activating formations. With practised precision, they strike the star simultaneously. Each impact causes a harmonic resonance that makes the air vibrate. Cracks appear in the crystalline surface, revealing an inner core of pure, condensed firmament energy.',
          },
          {
            kind: 'text',
            text: 'For nearly an hour, they work methodically, breaking down the star piece by piece. Each fragment they extract is carefully stored in specialized containers that dampen the celestial energy. The process is mesmerizing to watch, a dance of cultivation techniques and physical labour performed with the confidence of true experts.',
          },
          {
            kind: 'text',
            text: 'Finally, only a small core remains, surrounded by the strange dark <shard>shard</shard> that seems untouched by their efforts.',
          },
          {
            kind: 'speech',
            character: starRaiders[0].name,
            text: `"The star is almost completely dismantled. The tear should begin closing soon. But as for that... thing." He gestures toward the <shard>shard</shard>, his expression a mix of curiosity and unease. "We have no idea what it is or what it does. Not my problem though."`,
          },
          {
            kind: 'text',
            text: 'He turns to you, holding out a substantial container filled with glowing fragments.',
          },
          {
            kind: 'speech',
            character: starRaiders[0].name,
            pose: 'smiling',
            text: `"Your share, as promised. First rights for first arrival. These star fragments will greatly benefit your cultivation if used properly."`,
          },
          {
            kind: 'addMultipleItem',
            items: [
              {
                item: {
                  name: separatorRight.name,
                },
                amount: '1',
              },
              {
                item: {
                  name: separatorLeft.name,
                },
                amount: '1',
              },
            ],
          },
          {
            kind: 'setMultiCharacter',
            left: [starRaiders[1].name, starRaiders[0].name, starRaiders[2].name],
            right: [starRaiders[3].name, starRaiders[4].name],
          },
          {
            kind: 'speech',
            character: starRaiders[1].name,
            pose: 'worried',
            text: `"Xue, what about that... thing? We really just going to leave it?"`,
          },
          {
            kind: 'text',
            text: "All eyes turn to the strange object still embedded in what remains of the star. Now that the celestial material around it has been removed, it's even more unsettling, a jagged piece of what looks like solidified otherness, its edges constantly shifting as if refusing to commit to a single shape.",
          },
          {
            kind: 'speech',
            character: starRaiders[3].name,
            pose: 'startled',
            text: `"I've never seen anything like it. Could it be a piece of the firmament itself? Not just energy, but actual material from beyond the skies?"`,
          },
          {
            kind: 'speech',
            character: starRaiders[0].name,
            text: `"Whatever it is, it's beyond our expertise. I'm not risking myself trying to extract something we don't understand. The rest of you are welcome to try it if you like though. I got places to be and stars to raid."`,
          },
          {
            kind: 'speech',
            character: starRaiders[4].name,
            text: `"Could be a fragment of a higher realm. You know the legends, pieces of ascended worlds sometimes fall back into the lower realms during celestial alignments."`,
          },
          {
            kind: 'speech',
            character: starRaiders[2].name,
            pose: 'worried',
            text: `"Or it could be something far worse. Look how the beasts were behaving... they were different. Strange."`,
          },
          {
            kind: 'speech',
            character: starRaiders[0].name,
            text: `"I say leave it. The star is dismantled, which was our goal. The tear is already beginning to close. Whatever that thing is, it can stay buried here."`,
          },
          { kind: 'clearCharacter' },
          {
            kind: 'text',
            text: 'True to his words, you notice the fissure in the sky above slowly contracting, its edges pulling inward like a healing wound. The strange distortions in reality around the crater are also receding, though the ground itself remains scorched and transformed.',
          },
          {
            kind: 'speech',
            character: starRaiders[0].name,
            pose: 'pointing',
            text: `"We've got what we came for. Time to move on. There are reports of another fallen star near the Western Ranges. Good fortune in your cultivation, friend."`,
          },
          {
            kind: 'text',
            text: 'With respectful nods, the star raiders gather their equipment and the harvested materials, stowing them into spatial rings and extracting their assorted transport devices.',
          },
          {
            kind: 'speech',
            character: starRaiders[0].name,
            pose: 'smiling',
            text: `"Meet you at the next one, friend!" The man says, before turning his blade away. With a clap of splitting air they blast away, within moments vanishing into the distance.`,
          },
          {
            kind: 'text',
            text: 'You take a moment to survey the devastation. Where once stood a bustling trading post at the crossroads, now lies only wreckage and scorched earth. Market stalls where merchants once hawked their wares are splintered beyond recognition. The inn where travelers once found respite is nothing but a collapsed shell. Homes where families lived their daily lives are reduced to rubble and ash.',
          },
          {
            kind: 'text',
            text: "As you turn to leave, you notice the strange shard still embedded in the remnants of the star. Though the raiders chose to leave it behind, something about it nags at your instincts. But whether it's a warning to stay away or an invitation to investigate further, you cannot tell.",
          },
          {
            kind: 'text',
            text: 'With one last look at the ruined settlement, you make your way back to where Zi Liang awaits with the survivors.',
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'worried',
            text: `"I saw the sky healing from here. Did you manage to destroy the star?"`,
          },
          {
            kind: 'text',
            text: 'You explain about the star raiders and their expertise in dismantling the fallen star, and you mention the strange shard they left behind.',
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'thoughtful',
            text: `"Star raiders... I've heard of them. Cultivators who specialize in harvesting the power from these celestial events. At least they helped end the immediate threat."`,
          },
          {
            kind: 'text',
            text: 'He looks back at the group of survivors, who are already preparing to continue their journey away from the devastation.',
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'serious',
            text: `"We've made arrangements to resettle temporarily in Luse Maocao Village. The headman there is an old friend, and he's agreed to take us in until we can decide what to do next. Some talk of rebuilding elsewhere, others of dispersing to different settlements."`,
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'smiling',
            text: `"The merchants have already begun making plans, traders always land on their feet, I suppose. They're talking about establishing a new trading post a few miles south, where the roads still meet."`,
          },
          {
            kind: 'text',
            text: 'His expression grows sombre as he gazes back at the ruins of Xidian Outpost one last time.',
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'weary',
            text: `"I've been coming here for decades. Fought off beasts waves, helped build new structures, watched children grow... all gone in a single night. But at least some of us survived, thanks to you."`,
          },
          {
            kind: 'text',
            text: 'He clasps your shoulder firmly, his grip conveying gratitude beyond words.',
          },
          {
            kind: 'speech',
            character: ziLiangName,
            pose: 'smiling',
            text: `"Whatever happens next, know that you've earned the eternal gratitude of everyone here. And if you learn anything about that strange shard... well, perhaps it's best left buried. Some mysteries aren't meant to be unravelled. Farewell, friend. May your cultivation path lead you to greater heights."`,
          },
          {
            kind: 'flag',
            flag: fallenStarQuestCompletedFlag,
            value: '1',
            global: true,
          },
          {
            kind: 'analytics',
            type: 'progression',
            eventName: 'fallenStarDevastationCompleted',
          },
        ],
      },
    },
  ],
};
