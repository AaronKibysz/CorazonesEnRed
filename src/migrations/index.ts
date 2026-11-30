import * as migration_20261130_151945_inicial from './20261130_151945_inicial';

export const migrations = [
  {
    up: migration_20261130_151945_inicial.up,
    down: migration_20261130_151945_inicial.down,
    name: '20261130_151945_inicial'
  },
];
