import { LifespanFruitItem } from '../../../types/item';

import icon from '../../../assets/item/fruit/timelessStarfruit.png';

export const timelessStarfruit: LifespanFruitItem = {
  kind: 'fruit',
  subKind: 'lifespan',
  years: 5,
  name: 'Timeless Starfruit',
  description:
    "This luminous fruit falls from the heavens during rare celestial alignments, leaving fleeting trails of stardust in the night sky. Those who can track and consume a Timeless Starfruit find their internal energy synchronized with the cosmic rhythms, dramatically slowing their ageing process. However, each fruit can only sustain one person's extended lifespan, leading to fierce competition among cultivators when a star-shower occurs.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  valueTier: 10,
};

export const starEssenceFruit: LifespanFruitItem = {
  kind: 'fruit',
  subKind: 'lifespan',
  years: 10,
  name: 'Star Essence Fruit',
  description:
    'One of the myriad resources that can be harvested from a fallen star, this fruit is said to contain the essence of the star itself. Consuming it grants a cultivator a glimpse into the mysteries of the cosmos, and a taste of its power. However, the fruit is extremely rare, for star beasts defend all sources with deadly viciousness. Only those with the most solid foundations, or a reliable band of allies, can hope to fight through and harvest it.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  valueTier: 10,
};

export const bodilyPerfectionFruit: LifespanFruitItem = {
  kind: 'fruit',
  subKind: 'lifespan',
  years: 20,
  name: 'Bodily Perfection Fruit',
  description:
    'Grown only in the carefully curated chambers of what was once the Gian academy, this fruit is the pinnacle of research into life extension. One bite can purify the meridians and reshape the body, imparting an ethereal beauty and longevity that defies the natural order. Few can be grown each year, but the Gian always sell them to fund their lavish way of life.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  valueTier: 20,
};

export const lifespanFruits = [timelessStarfruit, starEssenceFruit, bodilyPerfectionFruit];
