import { weaponVfx } from '../../vfx/techniques/weapon';
import { ArtefactItem, ArtefactTechnique } from '../../../types/item';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { razorBlossom } from '../../techniques/blossom/blossom';
import { metalShard, temperedTrigger } from '../../techniques/weapon/weapon';
import { flag } from '../../../util/flag';
import { TechniqueCondition } from '../../../types';

import bloomIcon from '../../../assets/item/artefact/techniques/icon5.png';
import temperIcon from '../../../assets/item/artefact/techniques/icon13.png';
import iconAsset from '../../../assets/item/artefact/ThornbloomArsenal.png';

const shardCondition: TechniqueCondition = {
  kind: 'condition',
  condition: `${flag(metalShard.name)} >= 1`,
};

const razorBloom = (
  blossomStacks: number,
  damage: number,
  damageKey?: string,
  blossomKey?: string,
): ArtefactTechnique => ({
  icon: bloomIcon,
  tooltip: `Consume <num>1</num> <name>Metal Shard</name> to deal {damage.amount} damage and gain {buffSelf.amount} of {buffSelf.buff}.`,
  effects: [
    {
      kind: 'damage',
      condition: shardCondition,
      amount: { value: damage, stat: 'artefactpower', upgradeKey: damageKey },
    },
    {
      kind: 'buffSelf',
      buff: razorBlossom,
      condition: shardCondition,
      amount: { value: blossomStacks, stat: undefined, upgradeKey: blossomKey },
    },
    {
      kind: 'consumeSelf',
      buff: metalShard,
      amount: { value: 1, stat: undefined },
    },
  ],
});

const forgeTemper = (tempScaling: number): ArtefactTechnique => ({
  icon: temperIcon,
  tooltip: `Consume <num>1</num> <name>Metal Shard</name> to temper all your <name>Dancing Weapons</name> once per <num>10</num> stacks of <name>${razorBlossom.name}</name> you have.`,
  effects: [
    {
      kind: 'trigger',
      triggerKey: temperedTrigger,
      condition: shardCondition,
      amount: { value: tempScaling, stat: undefined, scaling: razorBlossom.name },
      cantUpgrade: true,
    },
    {
      kind: 'consumeSelf',
      buff: metalShard,
      amount: { value: 1, stat: undefined },
      cantUpgrade: true,
    },
  ],
});

const bloom = razorBloom(1, 0.3);
const bloomPlus = razorBloom(1, 0.35);
const bloomS = razorBloom(1, 0.4, 'damage', 'blossomStacks');
const temper = forgeTemper(0.1);

const description =
  'A narrow cylinder of dark iron with four shallow grooves cut lengthwise along its surface, each groove packed with compressed thornvine held under a fitted ring of bright metal. As with most of the crafts made for the Life Flourishing realm, this artefact is tightly coupled with multiple schools of qi manipulation, bringing the diverse arts together. It is said that such partnerships proves easier and easier to accomplish as the realms progress, and that ninth realm should be able to unite all into one great art of cultivation.';

export const thornbloomArsenal: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [bloom, bloom, bloom, bloom, bloom, bloom, bloom, temper],
  name: 'Thornbloom Arsenal',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const thornbloomArsenalPlus: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [bloomPlus, bloomPlus, bloomPlus, bloomPlus, bloomPlus, bloomPlus, bloomPlus, temper],
  name: 'Thornbloom Arsenal+',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const thornbloomArsenalS: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [bloomS, bloomS, bloomS, bloomS, bloomS, bloomS, bloomS, temper],
  name: 'Thornbloom Arsenal S',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    resonance: harmonyStacksStep('blossomStacks', razorBlossom.name, 13),
  },
};

export const thornbloomArsenals = [thornbloomArsenal, thornbloomArsenalPlus, thornbloomArsenalS];
