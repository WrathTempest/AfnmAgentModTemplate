import { UpgradeItem } from '../../types';

import icon5 from '../../assets/item/upgrade/sparklingCelestialJade.png';
import icon6 from '../../assets/item/upgrade/divineHeavenlyJade.png';

export const upgradeJadeV: UpgradeItem = {
  kind: 'upgrade',
  name: 'Sparkling Celestial Jade (V)',
  description: `A shard of jade infused with qi that resonates with the power of the heavens. Can be used to infuse a measure of that power into equipment, pushing them beyond their meagre materials into a higher realm.
  
  <br/>
  <br/>

  Used to upgrade a piece of equipment from the <name>Core Formation</name> realm to the <name>Pillar Creation</name> realm in a <name>Reforge Workshop</name>.`,
  icon: icon5,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const upgradeJadeVI: UpgradeItem = {
  kind: 'upgrade',
  name: 'Divine Heavenly Jade (VI)',
  description: `A jade chunk infused with hyper dense qi that invokes qi resonance for miles of your surroundings. Can be used to infuse a measure of that power into equipment, pushing them beyond their bounds into a higher realm.
  
  <br/>
  <br/>

  Used to upgrade a piece of equipment from the <name>Pillar Creation</name> realm to the <name>Life Flourishing</name> realm in a <name>Reforge Workshop</name>.`,
  icon: icon6,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const upgradeJades = [upgradeJadeV, upgradeJadeVI];
