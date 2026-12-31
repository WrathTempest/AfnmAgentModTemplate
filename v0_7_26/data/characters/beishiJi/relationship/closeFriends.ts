import { CharacterRelationshipDefinition } from '../../../../types/character';
import { northernRoadName, scenicTavernName } from '../../../locations/locationNames';
import { stellarFragment } from '../../../monsters/fallenStar/stellarFragment';
import { beishiJiCloseFriendsFlag, beishiJiName } from '../beishiJiFlags';
import stellarFragmentImg from '../../../../assets/monster/stellarFragment.png';
import { celestialDiscordance } from '../../../monsters/fallenStar/celestialDiscordance';
import celestialDiscordanceImg from '../../../../assets/monster/celestialDiscordance.png';
import { starRaiders } from '../../starRaiders/starRaiders';
import { tEnhance } from '../../../items/pillarShards/pc/channelling/event/tEnhance';

export const closeFriends: CharacterRelationshipDefinition = {
  requiredApproval: 15,
  relationshipCategory: 'Friendly',
  name: 'Close Friends',
  tooltip:
    'Believes you can be close, she shares her burdens with you and hopes to help you with yours.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'laughing',
        text: `"Travel together? I thought you'd never ask!"`,
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'blushing',
        text: `"I'll make sure to stick to you like glue {forename}."`,
      },
    ],
    duration: 4,
    buff: {
      canStack: false,
      stats: {
        maxbarrier: {
          value: 0.1,
          scalesWithCharisma: true,
          stat: 'maxbarrier',
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'heal',
          amount: {
            value: 0.175,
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
        successChanceBonus: { value: 0.05, scalesWithCharisma: true, stat: undefined },
        itemEffectiveness: { value: 7, scalesWithCharisma: true, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    dissolveParty: [
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'serious',
        text: `"If I'm gone too long, the city may revoke my position, so I must be heading back."`,
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'smiling',
        text: `"Until next time, {forename}. I had a blast."`,
      },
    ],
  },
  progressionEvent: {
    name: 'Star Stricken Land',
    tooltip: "You've received urgent callings from Beishi Ji, it seems she needs help.",
    event: [
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'worried',
        text: `"{forename}! Hurry, I'm glad you came so quick, we need to go!"`,
      },
      {
        kind: 'text',
        text: `Stunned but rushed, you are grabbed by Beishi Ji and she smashes a teleport seal bringing you with her.`,
      },
      {
        kind: 'location',
        location: scenicTavernName,
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'worried',
        text: `"Okay, it looks like it hasn't affected here yet."`,
      },
      {
        kind: `choice`,
        choices: [
          {
            text: `"Slow down, what is going on?"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'serious',
        text: `"I was in the area nearby gathering evidence to convict a particularly nasty group when out of nowhere a <b><i>massive</i></b> rock flew down from the heavens! After it crashed into the land, these terrifying creatures spilled out, thats why I contacted you, we have to help!"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Lead the way."`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'worried',
        text: `Beishi Ji tightly smiles before saying. "Thank you {forename}... Come, it's this way!"`,
      },
      {
        kind: 'location',
        location: northernRoadName,
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'startled',
        text: `"{forename} look, there it is!"`,
      },
      {
        kind: 'text',
        text: `Just a way ahead of the two of you is an almost apocalyptic scene. Countless freakish, unnatural creatures rushing to any living thing in the area. A crater of unfathomable size, and flames desolating the greenery. You can make out people trying to defend themselves against the beasts, but falling in moments.`,
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'serious',
        text: `"Lets go, we have to help!"`,
      },
      {
        kind: 'teamUp',
        character: beishiJiName,
      },
      {
        kind: 'combat',
        enemies: [
          {
            ...stellarFragment,
            image: stellarFragmentImg,
            spawnCondition: {
              hpMult: 0.55,
              buffs: [],
            },
          },
          {
            ...stellarFragment,
            image: stellarFragmentImg,
            spawnCondition: {
              hpMult: 0.65,
              buffs: [],
            },
          },
          {
            ...celestialDiscordance,
            image: celestialDiscordanceImg,
            spawnCondition: {
              hpMult: 0.55,
              buffs: [],
            },
          },
        ],
        victory: [
          {
            kind: 'text',
            text: `Despite the overwhelming pressure these beasts radiate, you manage to take them down. If they weren't already weakened when you arrived, you aren't sure what the result would've been.`,
          },
          {
            kind: 'setMultiCharacter',
            left: [beishiJiName],
            right: [starRaiders[1].name],
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'startled',
            text: `"{forename}, look!" she says, before pointing to the skies.`,
          },
          {
            kind: 'text',
            text: `A dozen brilliant flashes of light precede the arrival of 5 stifling and oppressive auras. As soon as they arrive they make short work of the remaining beasts, and begin dismantling and destroying the meteor they stem from.`,
          },
          {
            kind: 'text',
            text: `One of the party flashes over to you, and appraises you.`,
          },
          {
            kind: 'speech',
            character: starRaiders[1].name,
            condition: `realm == 4`,
            text: `"A Core Formation cultivator? How did you survive this...? You're not a noble like us? Either you're extremely lucky or one fierce fellow. Either way, you did well to hold on until we got here, as a reward take this. We dug it out of another star, and I no longer have a use for it. Hold onto it, it may help when you breakthrough.`,
          },
          {
            kind: 'speech',
            character: starRaiders[1].name,
            pose: 'stern',
            condition: 'realm == 5',
            text: `"What are you doing standing around? Don't you see the people injured and dying? If you were here, you should've handled this star as soon as possible, what were you doing? This is why us nobles have to work so hard!"`,
          },
          {
            kind: 'speech',
            character: starRaiders[1].name,
            condition: 'realm == 5',
            text: `"Still, we did barge in and steal all the good stuff. Etiquette is etiquette, take this. Its the best thing we found in this star. Next time, don't just sit there like a fool letting devasation run amok."`,
          },
          {
            kind: 'addItem',
            item: {
              name: tEnhance.name,
            },
            amount: `2`,
          },
          {
            kind: 'text',
            text: `With the remnants taken care of you follow Beishi Ji back to the tavern she teleported you two to.`,
          },
          {
            kind: 'setCharacter',
            character: beishiJiName,
          },
          {
            kind: 'location',
            location: scenicTavernName,
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'startled',
            text: `"What... was that? I've never heard of that level of devastation happening, and those cultivators, they were so powerful..."`,
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'thoughtful',
            text: `"They said they were nobles? If thats true, their duties truly are heavy beyond belief..."`,
          },
          {
            kind: 'text',
            text: `Beishi Ji looks back into the plains once more before continuing.`,
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'worried',
            text: `"Those things were so powerful, and terrifying, but you rushed right in after I asked you to {forename}. I knew you were brave, I mean, just look at how we met. But this is still more than I ever expected. Thank you so much for helping today."`,
          },
          {
            kind: 'progressRelationship',
            character: beishiJiName,
          },
          {
            kind: 'flag',
            flag: beishiJiCloseFriendsFlag,
            value: '1',
            global: true,
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'serious',
            text: `"Personally, I could barely handle a single strike of those monsters so I desperately need to get back and recuperate and get myself back into peak condition. Seeing what I saw today, I know for sure now that I should continue what I'm doing. If what I do eases the work the nobles-- the <i>true</i> nobles do, then I'm doing my part."`,
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'smiling',
            text: `"I'll see you around, okay {forename}?"`,
          },
        ],
        defeat: [
          {
            kind: 'text',
            text: `Despite being injured, these beasts prove to be a terrifying force through and through. You are forced back continuosly before being knocked flat on the ground.`,
          },
          {
            kind: 'setMultiCharacter',
            left: [beishiJiName],
            right: [starRaiders[1].name],
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'afraid',
            text: `Beishi Ji cries out in pure terror, "<b><i>{forename} NO!!</i></b>"`,
          },
          {
            kind: 'text',
            text: `Just before the creature pounces on you, a shadow flits by and the beast falls to the ground still.`,
          },
          {
            kind: 'speech',
            character: starRaiders[1].name,
            condition: `realm == 4`,
            text: `"A Core Formation cultivator? You should leave quickly, let us nobles clean this mess up. You truly fought well to survive up until this point. Take this as a little reward from this impressed senior. Now grab that girl and get out of here.`,
          },
          {
            kind: 'speech',
            character: starRaiders[1].name,
            pose: 'stern',
            condition: 'realm == 5',
            text: `"What use are you?! Are you just a sheltered little flower, how did these weak star beasts bring you to this state. <i>This</i> is why us nobles need to rush around all the time, otherwise people like you will just let these damned things run rampant."`,
          },
          {
            kind: 'speech',
            character: starRaiders[1].name,
            pose: 'stern',
            condition: 'realm == 5',
            text: `"Take this and get out of my sight. You were here first so you technically have claim to the loot, but with your performance you're lucky I'm even giving you these. Now scram!"`,
          },
          {
            kind: 'addItem',
            item: {
              name: tEnhance.name,
            },
            amount: `2`,
          },
          {
            kind: 'text',
            text: `Stumbling back, you meet up with Beishi Ji and return to the tavern she teleported you two to.`,
          },
          {
            kind: 'setCharacter',
            character: beishiJiName,
          },
          {
            kind: 'location',
            location: scenicTavernName,
          },
          {
            kind: `speech`,
            character: beishiJiName,
            pose: 'worried',
            text: `"{forename}... I'm.. I'm sorry. I dragged you into this, and you were so close to-"`,
          },
          {
            kind: 'text',
            text: `Beishi Ji chokes up, unable to continue speaking.`,
          },
          {
            kind: 'choice',
            choices: [
              {
                text: `Comfort her.`,
                children: [],
              },
              {
                text: `Let her release her emotions quietly.`,
                children: [],
              },
            ],
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'smiling',
            text: `As her emotions begin to settle, she looks up at you finally. "I can't thank you enough {forename}. Despite that situation, you somehow found the courage to rush forward when I asked. You're incredible."`,
          },
          {
            kind: 'progressRelationship',
            character: beishiJiName,
          },
          {
            kind: 'flag',
            flag: beishiJiCloseFriendsFlag,
            value: '1',
            global: true,
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'serious',
            text: `"Personally, I could barely handle a single strike of those monsters so I desperately need to get back and recuperate and get myself back into peak condition. Seeing what I saw today, I know for sure now that I should continue what I'm doing. If what I do eases the work the nobles-- the <i>true</i> nobles, then I'm doing my part."`,
          },
          {
            kind: 'speech',
            character: beishiJiName,
            pose: 'smiling',
            text: `"I'll see you around, okay {forename}?"`,
          },
        ],
      },
    ],
  },
};
