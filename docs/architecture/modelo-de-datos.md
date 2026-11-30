# Modelo de datos

Modelo relacional normalizado implementado como colecciones de Payload sobre PostgreSQL. Los nombres de colección usan kebab-case en el slug técnico y etiquetas en español para la interfaz.

## 1. Mapa de entidades

### Organización
- `oficinas` (offices)
- `users` (usuarios internos, auth de Payload)
- `invitations` (invitaciones de empleados)
- `office-settings` → **no se crea como colección separada**: los campos de política de publicación viven en `oficinas`. Ver decisión D-03.

### Eventos
- `events` (eventos)
- `event-participations` (participaciones por oficina)
- `event-milestones` → **embebido** como array de `events` (ver D-02).
- `event-categories` (categorías, administrables)
- `event-tags` → **sin colección propia** en v1: `tags` como array de texto controlado en `events`. Ver D-04.

### Ubicaciones
- `locations` (lugares, incluidas oficinas físicas cuando corresponda)
- `reception-points` (puntos de recepción)
- `event-locations` → relación por `reception-points` y `events` mediante `event-reception-points` (ver D-05).

### Beneficiarios
- `beneficiaries`
- `event-beneficiaries` (relación con datos específicos de la campaña)

### Donaciones
- `donation-types` (tipos de donación, reutilizables)
- `requested-items` → **embebido** en `event-reception-points` / `events` según el caso (ver D-06).
- `event-donation-goals` → embebido en `events` (objetivo cuantitativo opcional).
- `reception-point-donation-rules` → `event-reception-points.donations` (ver D-05).

### Contenidos
- `event-updates` (novedades)
- `news` (noticias generales)
- `galleries` (galerías)
- `gallery-items` → **relación** `galleries.items` con `media` y orden; no tabla separada (ver D-07).

### Multimedia
- `media` (archivos)
- Relaciones de uso: campos `upload` en cada contenido. La consulta de referencias se resuelve con el índice de relaciones de Payload. No existe `media-relationships` como tabla propia (ver D-08).

### Administración
- `notifications`
- `audit-logs`
- `site-settings` (global)

## 2. Diagrama de relaciones

```
oficinas 1───* users
oficinas 1───* invitations (oficina destino)
oficinas 1───* events (responsibleOffice)
events 1───* event-participations *───1 oficinas
events *───* reception-points  (vía event-reception-points)
events *───* beneficiaries     (vía event-beneficiaries)
events *───* locations         (lugares relacionados, array)
events 1───* event-updates
events 1───* news (opcional, news.event)
galleries *───* events / event-updates / news (relación polimórfica de Payload)
media *───* (cualquier contenido con upload)
reception-points *───1 locations
reception-points *───0..1 oficinas (cuando corresponda)
audit-logs *───0..1 users, *───1 oficinas
notifications *───1 users
```

## 3. Colecciones principales

### `oficinas`
| Campo | Tipo | Notas |
|---|---|---|
| `nombre` | text, requerido | |
| `slug` | text, único, requerido | identificador interno y URL |
| `direccion`, `ciudad`, `provincia` (default Mendoza), `pais` (default Argentina) | text | |
| `coordenadas` | point | |
| `telefono`, `emailInstitucional` | text / email | |
| `horarios` | array (día, desde, hasta) | |
| `fotografia` | upload → `media` | |
| `descripcion` | richText | |
| `activa` | checkbox | desactivar no borra historial |
| `politicaPublicacion` | select: `directa` / `aprobacion` | default `aprobacion` |
| `administradorPrincipal` | relationship → users | validado: debe ser `admin_oficina` de esa oficina |

### `users`
| Campo | Tipo | Notas |
|---|---|---|
| `nombre`, `apellido` | text | |
| `email` | email, único | |
| `rol` | select: `admin_regional`, `admin_oficina`, `empleado` | `access.update` restringido; ver permisos |
| `oficina` | relationship → oficinas, requerido salvo `admin_regional` | campo protegido |
| `activo` | checkbox | login rechazado si false |
| `ultimoAcceso` | date | |

Payload Auth gestiona hash de contraseña, sesiones y recuperación. `users` no se elimina: se desactiva.

Decisión para futuro multi-oficina: en v1 un usuario tiene **una** oficina. La ampliación se hará con una colección `memberships (user, office, rol)` sin romper `users.oficina` (migración documentada en ADR-0005).

### `invitations`
| Campo | Tipo | Notas |
|---|---|---|
| `email` | email | |
| `oficina` | relationship | |
| `rol` | select: `empleado`, `admin_oficina` | |
| `tokenHash` | text, oculto | nunca devuelto por API |
| `vencimiento` | date | 7 días por defecto |
| `estado` | select: `pendiente`, `aceptada`, `vencida`, `revocada` | |
| `invitadaPor` | relationship → users | |
| `usadaEn` | date | protección contra reutilización |

### `events`
Secciones del formulario (pestañas) según la especificación:

1. **General**: `nombre`, `slug`, `resumenBreve`, `descripcionCompleta` (richText), `objetivos` (richText), `categoria` (→ `event-categories`), `etiquetas` (array de texto), `imagenPrincipal` (→ media), `imagenes` (→ media, array), `destacados` (array), `mensajePrincipal`, `estadoPublicacion` (`borrador`, `programado`, `publicado`, `archivado`), `visibilidadPublica` (checkbox), `fechaProgramada`.
2. **Fechas**: `sinFechaInicio` (checkbox), `fechaInicio`, `sinFechaFin` (checkbox), `fechaFin`, `fechaEfectivaFin`. Validación: si `sinFechaInicio` = false, `fechaInicio` es obligatoria. Igual para fin.
3. **Cronograma**: `hitos` (array): `titulo`, `fecha`, `hora` (opcional), `descripcion`, `ubicacion` (→ locations), `orden`.
4. **Oficinas**: `oficinaResponsable` (requerido, inmutable salvo admin_regional, derivado del creador), `estadoEvento` (`proximo`, `activo`, `finalizado`, `cancelado`) — **separado** de `estadoPublicacion`; los cambios de estado requieren confirmación explícita y generan auditoría. Las participaciones se gestionan en `event-participations`.
5. **Lugares**: `lugares` (→ locations, many).
6. **Beneficiarios**: relación a `event-beneficiaries`, no directa.
7. **Donaciones**: `tiposDonacion` (→ donation-types, many), `articulosSolicitados` (array: `donationType`, `descripcion`, `condiciones`, `restricciones`, `instrucciones`, `objetivoCantidad` opcional), `periodoRecepcion` (inicio, fin). Puntos vía `event-reception-points`.
8. **Multimedia**: `galerias` (→ galleries, many), `informeFinal` (→ media, privado), `documentos`.
9. **Información adicional**: `preguntasFrecuentes` (array), `contactos` (array), `enlaces` (array con `url` y `tipo`; incluye enlace externo a Instagram sin importación), `aclaraciones`, `logistica` (richText), `secciones` (array de bloques).
10. **Resultados**: `resultados` (group): `resultado` (richText), `cantidadDonaciones`, `cantidadArticulos`, `beneficiariosAlcanzados`, `institucionesBeneficiadas`, `fechaEntrega`, `observaciones`, `estadoVerificacion` (`pendiente`, `confirmado`), `informeCierrePublicado` (checkbox). Cantidades: numéricas, nullable, sin valor por defecto.

### `event-participations`
| Campo | Tipo | Notas |
|---|---|---|
| `evento` | relationship → events, requerido | |
| `oficina` | relationship → oficinas, requerido | |
| `tipoColaboracion` | select múltiple: `recoleccion`, `puntos_recepcion`, `difusion`, `actividades`, `logistica`, `recursos`, `otra` | |
| `descripcionSolicitud` | textarea | visible antes de aceptar |
| `estado` | select: `pendiente`, `aceptada`, `rechazada`, `retirada`, `finalizada` | |
| `motivoRechazo` | textarea opcional | |
| `invitadaPor` | relationship → users | |
| `contactosResponsables` | relationship → users, many | |
| `fechaEnvio`, `fechaRespuesta`, `fechaRetiro` | date | |
| `recordatorios` | number | |

Restricción de unicidad: `(evento, oficina)` único. Ver §4.

### `event-reception-points`
Relación evento ↔ punto de recepción:

| Campo | Tipo |
|---|---|
| `evento`, `puntoRecepcion` | relationship |
| `donacionesAceptadas` | relationship → donation-types, many |
| `fechaInicio`, `fechaFin` | date |
| `horarios` | array |
| `instrucciones` | richText |
| `estadoRecepcion` | select: `programado`, `activo`, `pausado`, `finalizado` |

Restricción: `(evento, puntoRecepcion)` único.

### `reception-points`
Nombre, `ubicacion` (→ locations), `tipo` (`oficina`, `externo`), `oficinaAsociada` (opcional), `responsable`, `horarios`, `contacto`, `instrucciones`, `activo`.

### `locations`
Nombre, `tipo` (`oficina`, `punto_recepcion`, `merendero`, `institucion`, `lugar_realizacion`, `lugar_entrega`, `barrio`, `organizacion`, `otro`), dirección, ciudad, provincia, país, `coordenadas`, `geocodificacionOrigen` (`manual`, `nominatim`), descripción, contacto, horarios, fotografías (→ media), `activa`.

### `beneficiaries`
Nombre, `tipo` (`persona`, `organizacion`, `institucion`, `merendero`, `barrio`, `comunidad`, `otro`), descripción pública, `informacionInterna` (oculta por access), `ubicacion` (→ locations), `archivos` (→ media privados), `contienePersonasMenores` (checkbox), `publicable` (checkbox). Datos personales de personas físicas: campos no incluidos por defecto; si se requieren, ADR específico.

### `event-beneficiaries`
Evento, beneficiario, `descripcionEnEvento`, `publicable`, `alcance` (número confirmado, nullable), `autorizacionImagen` (→ media con documento de autorización, privado).

### `event-updates` (novedades)
Título, descripción corta, contenido (richText), `oficina` (origen, derivado en servidor), `autor` (derivado), `evento` (opcional si la novedad es general, pero las novedades son por evento según spec §9.2; `evento` requerido), `fecha`, `media` (array), `estadoPublicacion` (`borrador`, `pendiente_revision`, `cambios_solicitados`, `rechazado`, `programado`, `publicado`, `retirado`), `revision` (group: `revisadaPor`, `fechaRevision`, `comentario`), `programadaPara`.

### `news`
Título, descripción, contenido, imagen principal, galería (→ galleries), oficina, autor, categoría (→ `event-categories` con tipo `noticia` o colección `news-categories`; decisión D-09), fecha, `estadoPublicacion` con los mismos valores que novedades.

### `galleries`
Título, descripción, `tipo` (`fotos`, `videos`, `documentos`), `items` (array: `media`, `orden`, `esPortada`), `portada` (→ media), `fecha`, `oficina`, `autor`, `relacionadas` (polimórfico: events, event-updates, news), `estado`.

### `media`
Nombre, descripción, `tipo` (`imagen`, `video`, `documento`), formato, tamaño, `textoAlternativo` (obligatorio para imágenes publicadas), `oficina`, `creadoPor`, `visibilidad` (`publico`, `privado`), `estado` (`activo`, `papelera`), `fuenteExterna` (reservado para futuro, no usado en v1), `autorizacionImagen`. Variantes generadas por `imageSizes`. Archivos públicos y privados en buckets/prefijos distintos.

### `notifications`
`usuario`, `tipo` (enum de §15 del brief), `titulo`, `mensaje`, `enlace` (ruta interna), `leida`, `leidaEn`, `clave` (de-duplicación).

### `audit-logs`
`usuario`, `oficina`, `accion` (`create`, `update`, `delete`, `publish`, `approve`, `reject`, `invite`, `accept`, `decline`, `withdraw`, `login`, `permission_change`, `deactivate`…), `entidad`, `registroId`, `valoresAnteriores` (json), `valoresNuevos` (json), `resultado` (`ok`, `denegado`, `error`), `ip` (hash o truncada), `creadoEn`. Sin `update` ni `delete` para ningún rol.

### Globals
- `site-settings`: hero, textos institucionales, mensaje de cierre, redes y enlaces, datos de contacto. Editable solo por `admin_regional`.

## 4. Restricciones de integridad

| Restricción | Mecanismo |
|---|---|
| Un responsable por evento | campo requerido, no nulo, único valor |
| Una participación por (evento, oficina) | índice único compuesto |
| Un punto por (evento, punto) | índice único compuesto |
| Una invitación pendiente por (evento, oficina) | índice parcial único (`WHERE estado = 'pendiente'`), vía migración manual |
| Oficina responsable no puede ser participante | validación en `beforeValidate` de `event-participations` |
| Fecha sin confirmación | validación condicional en `events` |
| Participación aceptada requiere `fechaRespuesta` | validación en `beforeChange` |
| Archivo referenciado no se elimina | `beforeDelete` de `media` consulta referencias antes de mover a papelera |
| Oficina con eventos no se elimina | `access.delete` = false para todos; solo desactivación |

## 5. Decisiones de modelado

- **D-01 — Oficinas separadas de ubicaciones.** Una oficina es una organización interna; una ubicación es un lugar físico. Una oficina puede tener una `location` vinculada (`oficinas.ubicacion`), pero no son la misma entidad.
- **D-02 — Hitos embebidos.** Los hitos solo tienen sentido dentro de un evento y no se reutilizan. Se modelan como array. Si luego se necesita reutilizarlos, se migran a colección.
- **D-03 — `office-settings` dentro de `oficinas`.** La política de publicación es un atributo de la oficina; separarla agregaría joins sin beneficio en v1.
- **D-04 — Etiquetas como texto controlado.** Las etiquetas no necesitan entidad ni gestión propia en v1. Si el portal necesita filtros por etiqueta con administración, se promueve a colección.
- **D-05 — Relación evento ↔ punto de recepción como colección intermedia.** Necesaria porque cada relación tiene atributos propios (fechas, horarios, donaciones aceptadas, estado). Es el caso que justifica una tabla de unión.
- **D-06 — Artículos solicitados embebidos en el evento.** Son específicos de cada campaña. Los tipos de donación (`donation-types`) sí son reutilizables y son colección.
- **D-07 — Galerías con items embebidos.** Un `gallery-item` no tiene vida fuera de su galería; la relación se modela como array con referencia a `media`.
- **D-08 — Sin tabla `media-relationships`.** Payload registra las relaciones de cada campo `upload` y permite consultar referencias. Crear una tabla paralela duplicaría información y podría desincronizarse.
- **D-09 — Categorías.** `event-categories` para eventos y `news-categories` para noticias: colecciones separadas porque los dominios son distintos, aunque comparten estructura. Revisar si el usuario prefiere una única colección `categorias` con `tipo`.
- **D-10 — Estados de publicación separados de estados de evento.** Son dimensiones independientes (`estadoPublicacion` y `estadoEvento`), como exige la especificación.
- **D-11 — Auditoría como colección, no archivo.** Permite consulta desde el CMS con los mismos filtros de acceso. Tabla de solo inserción.

## 6. Cumplimiento de la especificación de relaciones (§21)

| Requisito | Cumplido por |
|---|---|
| Múltiples oficinas por evento | `event-participations` |
| Una oficina responsable por evento | `events.oficinaResponsable` (requerido) |
| Invitaciones individuales por oficina | `event-participations` + índice único |
| Múltiples ubicaciones por evento | `events.lugares` + `event-reception-points` |
| Reutilización de beneficiarios | `beneficiaries` + `event-beneficiaries` |
| Múltiples novedades por evento | `event-updates.evento` |
| Múltiples archivos por contenido | campos `upload` many |
| Reutilización controlada de archivos | `media` + verificación de permisos en `afterRead`/`beforeChange` |
