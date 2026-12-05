import * as migration_20261205_192704_initial from './20261205_192704_initial';

export const migrations = [
  {
    up: migration_20261205_192704_initial.up,
    down: migration_20261205_192704_initial.down,
    name: '20261205_192704_initial'
  },
];
