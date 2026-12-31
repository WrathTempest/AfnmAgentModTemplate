import { sporeBearingThorn } from '../battleArts/blossom/graveMulch/sporeBearingThorn';
import { blightColony } from '../battleArts/blossom/graveMulch/specials/blightColony';
import { cleansingBreath } from '../battleArts/none/utility/cleansingBreath';
import { spreadingHost } from '../battleArts/blossom/finisher/spreadingHost';
import { desperateEvasion } from '../battleArts/none/lifesaving/desperateEvasion';
import { Character, FollowCharacterDefinition } from '../../types/character';
import { Buff } from '../../types/buff';
import { CraftingBuff } from '../../types/craftingBuff';
import { celadonFlameBrewersName, shenHendaCityName } from '../locations/locationNames';
import { flag } from '../../util/flag';

// Art reference: adult woman with long dark hair and gold hair ornaments, green and white robes with gold trim and jewellery, a half-lidded grin, a green vial raised beside her face, and a small purple pill held between the fingers of her other hand.
import image from '../../assets/npc/maoMao.png';
import maoMaoExaminingPose from '../../assets/npc/maoMao-examining.png';
import maoMaoHushingPose from '../../assets/npc/maoMao-hushing.png';
import maoMaoLaughingPose from '../../assets/npc/maoMao-laughing.png';
import maoMaoPointingPose from '../../assets/npc/maoMao-pointing.png';
import maoMaoSmilingPose from '../../assets/npc/maoMao-smiling.png';
import maoMaoSmugPose from '../../assets/npc/maoMao-smug.png';
import maoMaoStartledPose from '../../assets/npc/maoMao-startled.png';
import maoMaoThoughtfulPose from '../../assets/npc/maoMao-thoughtful.png';
import maoMaoWorriedPose from '../../assets/npc/maoMao-worried.png';
import portraitAsset from '../../assets/npc/maoMaoPortrait.png';

const maoMaoName = 'Mao Mao';

const toxicityScaledEqn = 'toxicity/maxtoxicity + (toxicity/maxtoxicity >= 0.9) * 0.5';

const maoMaoBuff: Buff = {
  name: `${maoMaoName}'s Toxic Edge`,
  icon: portraitAsset,
  canStack: false,
  statsTooltip: `
  Barrier Effectiveness: {barrierMitigation} based on toxicity, gaining maximum when <name>Toxicity</name> is full. Increased by <num>50%</num> when over <num>90%</num> <name>Toxicity</name>.
  <br/>
  Power: {power} based on toxicity, gaining maximum when <name>Toxicity</name> is full. Increased by <num>50%</num> when over <num>90%</num> <name>Toxicity</name>.
  `,
  stats: {
    barrierMitigation: {
      value: 30,
      stat: undefined,
      eqn: toxicityScaledEqn,
    },
    power: {
      value: 0.3,
      stat: 'power',
      eqn: toxicityScaledEqn,
    },
  },
  stacks: 1,
};

const maoMaoCraftingBuff: CraftingBuff = {
  name: `${maoMaoName}'s Toxic Concoction`,
  icon: portraitAsset,
  canStack: false,
  stats: {
    control: { value: 0.3, stat: 'control', eqn: 'toxicity/maxtoxicity' },
    intensity: { value: 0.3, stat: 'intensity', eqn: 'toxicity/maxtoxicity' },
  },
  effects: [],
  statsTooltip:
    'Control: {control} based on current <name>Toxicity</name>.<br/>Intensity: {intensity} based on current <name>Toxicity</name>.',
  stacks: 1,
  displayLocation: 'companion',
  companionImage: image,
};

export const maoMaoFollow: FollowCharacterDefinition = {
  duration: 6,
  cooldown: 1,
  supportsJoiningParty: true,
  formParty: [
    {
      kind: 'speech',
      character: maoMaoName,
      text: `${maoMaoName} slips a stoppered vial into her satchel. "I'll come. You find the ingredients, I'll do the brewing. Tell me exactly when the sweetness gives way to the bitter edge."`,
    },
  ],
  dissolveParty: [
    {
      kind: 'speech',
      character: maoMaoName,
      text: `"Time I took my cauldron back to the Brewers. If your next pill makes the lamps look twice as bright, come tell me how long it lasted."`,
    },
  ],
  buff: maoMaoBuff,
  craftingBuff: maoMaoCraftingBuff,
};

export const maoMao: Character = {
  battleLoadout: {
    martial: sporeBearingThorn,
    special: blightColony,
    utility: cleansingBreath,
    finisher: spreadingHost,
    lifesaving: desperateEvasion,
  },
  gender: 'female',
  name: maoMaoName,
  allegiance: celadonFlameBrewersName,
  bio: 'A Celadon Flame brewer who delights in strong elixirs and the rush of toxicity. She greets you with a vial in one hand, a pill in the other, and a grin that invites you to choose.',
  condition: `guildRank_${flag(celadonFlameBrewersName)} >= 2`,
  definitions: [
    {
      kind: 'companion',
      condition: '1',
      realm: 'coreFormation',
      realmProgress: 'Late',
      shopInteraction: [],
      talkInteraction: [
        {
          condition: '1',
          event: [
            {
              kind: 'setCharacter',
              character: maoMaoName,
            },
            {
              kind: 'text',
              text: `You find ${maoMaoName} by a table in the Brewers' common room, a green vial raised beside her cheek and a small purple pill pinched between her fingers. She tips her head toward you, smiling as she nudges a chair out with her foot.`,
            },
            {
              kind: 'speech',
              character: maoMaoName,
              pose: 'smiling',
              text: `"{forename}! Remember the brew we drank for your promotion? I've added bitter root to this batch. Come look at the colour before I put the pill in."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: 'Examine the brew with her.',
                  children: [
                    {
                      kind: 'text',
                      text: `You take the chair beside her. Fine sediment clings to the inside of the vial, and the bitter scent of boiled herbs reaches you when ${maoMaoName} loosens its stopper.`,
                    },
                    {
                      kind: 'speech',
                      character: maoMaoName,
                      pose: 'examining',
                      text: `"See the sediment? The bitter root always leaves that behind. Last time I used it, the walls seemed to drift away before my fingers went numb. I wonder what a longer steep will do."`,
                    },
                  ],
                },
                {
                  text: '"I have to go."',
                  children: [
                    {
                      kind: 'speech',
                      character: maoMaoName,
                      pose: 'smiling',
                      text: `"All right. I'll have another batch ready when you get back."`,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
      stats: [],
      locations: [
        {
          kind: 'static',
          condition: '1',
          location: shenHendaCityName,
        },
      ],
      encounters: [],
    },
  ],
  relationship: [
    {
      name: 'Friends',
      relationshipCategory: 'Friendly',
      requiredApproval: 0,
      tooltip: 'Mao Mao shares her experimental brews with you and values your account of their effects.',
      followCharacter: maoMaoFollow,
    },
  ],
  followInteraction: maoMaoFollow,
  portrait: portraitAsset,
  image,
  poses: {
    examining: maoMaoExaminingPose,
    hushing: maoMaoHushingPose,
    laughing: maoMaoLaughingPose,
    pointing: maoMaoPointingPose,
    smiling: maoMaoSmilingPose,
    smug: maoMaoSmugPose,
    startled: maoMaoStartledPose,
    thoughtful: maoMaoThoughtfulPose,
    worried: maoMaoWorriedPose,
  },
};
