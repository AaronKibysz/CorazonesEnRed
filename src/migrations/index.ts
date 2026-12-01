import * as migration_20261130_151945_inicial from './20261130_151945_inicial';
import * as migration_20261130_154727_fase2_eventos from './20261130_154727_fase2_eventos';
import * as migration_20261130_170203_fase3_contenidos from './20261130_170203_fase3_contenidos';
import * as migration_20261130_173436_fase4_ubicaciones from './20261130_173436_fase4_ubicaciones';
import * as migration_20261130_175114_fase5_sitio from './20261130_175114_fase5_sitio';
import * as migration_20261130_181013_fase6_notificaciones from './20261130_181013_fase6_notificaciones';
import * as migration_20261130_192836_eventos_portada from './20261130_192836_eventos_portada';
import * as migration_20261130_193031_site_settings_contenido from './20261130_193031_site_settings_contenido';

export const migrations = [
  {
    up: migration_20261130_151945_inicial.up,
    down: migration_20261130_151945_inicial.down,
    name: '20261130_151945_inicial',
  },
  {
    up: migration_20261130_154727_fase2_eventos.up,
    down: migration_20261130_154727_fase2_eventos.down,
    name: '20261130_154727_fase2_eventos',
  },
  {
    up: migration_20261130_170203_fase3_contenidos.up,
    down: migration_20261130_170203_fase3_contenidos.down,
    name: '20261130_170203_fase3_contenidos',
  },
  {
    up: migration_20261130_173436_fase4_ubicaciones.up,
    down: migration_20261130_173436_fase4_ubicaciones.down,
    name: '20261130_173436_fase4_ubicaciones',
  },
  {
    up: migration_20261130_175114_fase5_sitio.up,
    down: migration_20261130_175114_fase5_sitio.down,
    name: '20261130_175114_fase5_sitio',
  },
  {
    up: migration_20261130_181013_fase6_notificaciones.up,
    down: migration_20261130_181013_fase6_notificaciones.down,
    name: '20261130_181013_fase6_notificaciones',
  },
  {
    up: migration_20261130_192836_eventos_portada.up,
    down: migration_20261130_192836_eventos_portada.down,
    name: '20261130_192836_eventos_portada',
  },
  {
    up: migration_20261130_193031_site_settings_contenido.up,
    down: migration_20261130_193031_site_settings_contenido.down,
    name: '20261130_193031_site_settings_contenido'
  },
];
