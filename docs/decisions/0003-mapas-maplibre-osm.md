# ADR-0003 — Mapas con MapLibre GL JS y OpenStreetMap

**Estado:** Propuesta

## Contexto

El portal necesita mapas interactivos con marcadores de oficinas, puntos de recepción y lugares de un evento. El brief exige no asumir gratuidad ni uso ilimitado de servicios de mapas, y considerar la geocodificación.

## Decisión

- Renderizado con **MapLibre GL JS** (licencia BSD, sin costo por carga de mapa).
- Teselas: **no** se usan servidores públicos de teselas de OpenStreetMap en producción sin revisar su política de uso. Se usará un proveedor de estilos/teselas explícito, configurado por `NEXT_PUBLIC_MAP_STYLE_URL`, elegido entre opciones con plan documentado (p. ej. MapTiler o un proveedor equivalente con límite y costo conocidos). Decisión final tras validar cuota y costo.
- Geocodificación: las coordenadas se cargan **manualmente** desde el CMS (campo de ubicación con el punto marcado). La geocodificación automática es opcional y, si se usa, con un servicio cuya política se revisa antes (Nominatim tiene límite estricto de 1 solicitud por segundo y prohíbe uso intensivo). Se guarda `geocodificacionOrigen` para trazabilidad.
- Carga diferida: el componente de mapa se importa dinámicamente solo en páginas que lo muestran.
- Sincronización listado ↔ mapa mediante estado compartido en el cliente, con los mismos datos filtrados por el servidor.

## Alternativas

| Alternativa | Motivo |
|---|---|
| Google Maps Platform | Costo por uso y términos de caché restrictivos; no se descarta, pero se evita por defecto |
| Leaflet + OSM | Válido y liviano; menos capacidades de estilo vectorial. Alternativa si MapLibre pesa demasiado |
| Mapbox GL | Licencia comercial con cambios de términos previos; se prefiere MapLibre (fork abierto) |

## Consecuencias

- Requiere elegir y contratar (o usar gratis dentro de límites) un proveedor de teselas antes de producción.
- Coordenadas precisas son responsabilidad de quien carga la ubicación; se validan rangos (Mendoza) como advertencia, no como bloqueo.
- Atribución de OpenStreetMap visible en el mapa, según licencia ODbL.
