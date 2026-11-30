import * as migration_20261130_151945_inicial from './20261130_151945_inicial';
import * as migration_20261130_154727_fase2_eventos from './20261130_154727_fase2_eventos';

export const migrations = [
  {
    up: migration_20261130_151945_inicial.up,
    down: migration_20261130_151945_inicial.down,
    name: '20261130_151945_inicial',
  },
  {
    up: migration_20261130_154727_fase2_eventos.up,
    down: migration_20261130_154727_fase2_eventos.down,
    name: '20261130_154727_fase2_eventos'
  },
];
