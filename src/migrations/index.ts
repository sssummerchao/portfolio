import * as migration_20261205_192704_initial from './20261205_192704_initial';
import * as migration_20261205_200052_homepage from './20261205_200052_homepage';
import * as migration_20261205_204241_card_media from './20261205_204241_card_media';

export const migrations = [
  {
    up: migration_20261205_192704_initial.up,
    down: migration_20261205_192704_initial.down,
    name: '20261205_192704_initial',
  },
  {
    up: migration_20261205_200052_homepage.up,
    down: migration_20261205_200052_homepage.down,
    name: '20261205_200052_homepage',
  },
  {
    up: migration_20261205_204241_card_media.up,
    down: migration_20261205_204241_card_media.down,
    name: '20261205_204241_card_media'
  },
];
