# Matriz de permisos

Esta matriz es la especificación para los *access control* de Payload. Cada celda debe traducirse a una regla probada en `tests/integration/access/`.

## 1. Roles

| Código | Rol | Ámbito |
|---|---|---|
| `visitante` | Visitante anónimo | Solo lectura de contenido público publicado |
| `empleado` | Empleado editor | Su oficina |
| `admin_oficina` | Administrador de oficina | Su oficina |
| `admin_regional` | Administrador general regional | Global |

Reglas de rol:

- El rol y la oficina solo los modifica `admin_regional` o `admin_oficina` (solo para empleados de su oficina, sin poder asignarse `admin_regional`).
- Ningún usuario puede cambiar su propio rol ni su oficina.
- `admin_oficina` no puede asignar `admin_oficina` a nadie fuera de sí mismo ni crear `admin_regional`.

## 2. Abreviaturas

- **O**: oficina propia (`user.office`).
- **R**: oficina responsable del evento (`event.responsibleOffice`).
- **P**: oficina participante **aceptada** en el evento (`participation.status = aceptada`).
- ✅ permitido · ❌ denegado · 🔸 condicionado (indicado)

## 3. Usuarios y oficinas

| Operación | visitante | empleado | admin_oficina | admin_regional |
|---|---|---|---|---|
| Ver oficinas activas (público) | ✅ | ✅ | ✅ | ✅ |
| Ver oficinas inactivas | ❌ | ❌ | ❌ | ✅ |
| Crear oficina | ❌ | ❌ | ❌ | ✅ |
| Editar datos de oficina | ❌ | ❌ | 🔸 solo la propia, sin cambiar estado ni responsable | ✅ |
| Desactivar oficina | ❌ | ❌ | ❌ | ✅ |
| Ver usuarios | ❌ | 🔸 solo sí mismo | 🔸 usuarios de su oficina | ✅ |
| Crear usuario por invitación | ❌ | ❌ | 🔸 solo empleados para su oficina | ✅ |
| Editar rol | ❌ | ❌ | 🔸 solo empleados de su oficina, a `empleado` | ✅ |
| Editar oficina de un usuario | ❌ | ❌ | ❌ | ✅ |
| Editar datos propios (nombre, contraseña) | ❌ | ✅ | ✅ | ✅ |
| Activar/desactivar usuario | ❌ | ❌ | 🔸 empleados de su oficina | ✅ |
| Eliminar usuario | ❌ | ❌ | ❌ | ❌ (solo desactivar) |

## 4. Eventos

| Operación | visitante | empleado | admin_oficina (responsable) | admin_oficina (participante) | admin_oficina (otra) | admin_regional |
|---|---|---|---|---|---|---|
| Leer evento publicado y público | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Leer evento borrador / programado | ❌ | 🔸 solo si R=O | ✅ si R=O | ❌ | ❌ | ✅ |
| Crear evento | ❌ | ❌ | ✅ (responsable = O) | ❌ | ❌ | ✅ |
| Editar información principal | ❌ | ❌ | ✅ si R=O | ❌ | ❌ | ✅ |
| Cambiar oficina responsable | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Modificar fechas y cronograma | ❌ | ❌ | ✅ si R=O | ❌ | ❌ | ✅ |
| Administrar beneficiarios | ❌ | ❌ | ✅ si R=O | ❌ | ❌ | ✅ |
| Invitar oficinas | ❌ | ❌ | ✅ si R=O | ❌ | ❌ | ✅ |
| Finalizar / cancelar evento | ❌ | ❌ | ✅ si R=O | ❌ | ❌ | ✅ |
| Archivar evento | ❌ | ❌ | ✅ si R=O | ❌ | ❌ | ✅ |
| Eliminar evento | ❌ | ❌ | ❌ | ❌ | ❌ | 🔸 solo si no tiene historial; por defecto no |

## 5. Participaciones (invitaciones)

| Operación | Responsable (admin_oficina R=O) | Invitada (admin_oficina de la oficina invitada) | Otra oficina | admin_regional |
|---|---|---|---|---|
| Crear invitación | ✅ | ❌ | ❌ | ✅ |
| Leer invitación | ✅ de su evento | ✅ de su oficina | ❌ | ✅ |
| Aceptar / rechazar | ❌ | ✅ si estado = pendiente | ❌ | ❌ (intervención solo por acción registrada) |
| Retirarse | ❌ | ✅ si estado = aceptada | ❌ | ✅ |
| Retirar invitación pendiente | ✅ | ❌ | ❌ | ✅ |
| Editar contribuciones propias | ✅ | ✅ si aceptada | ❌ | ✅ |
| Eliminar participación | ❌ | ❌ | ❌ | ❌ (solo cambio de estado) |

Reglas adicionales:

- Una participación **pendiente** no concede permisos de colaboración (lectura de borrador, edición de contenido propio, publicación en el evento).
- Una participación **rechazada** no genera participación visible; el registro permanece con estado `rechazada` y motivo opcional.
- Al retirarse, el estado pasa a `retirada`; el historial no se borra.
- La aceptación no transfiere responsabilidad principal.

## 6. Contenidos (novedades, noticias, galerías)

| Operación | visitante | empleado | admin_oficina | admin_regional |
|---|---|---|---|---|
| Leer publicado público | ✅ | ✅ | ✅ | ✅ |
| Leer borrador/pendiente/retirado de su oficina | ❌ | ✅ propio y de su oficina | ✅ de su oficina | ✅ |
| Crear novedad relacionada a evento | ❌ | 🔸 si la oficina participa o es responsable del evento y la política lo permite | ✅ si participa o es responsable | ✅ |
| Crear noticia general | ❌ | 🔸 según política de publicación | ✅ | ✅ |
| Editar propio contenido en borrador | ❌ | ✅ | ✅ | ✅ |
| Editar contenido ajeno dentro de la oficina | ❌ | ❌ | ✅ | ✅ |
| Enviar a revisión | ❌ | ✅ si política = aprobación | ✅ | ✅ |
| Aprobar / rechazar / solicitar cambios | ❌ | ❌ | ✅ de su oficina (no el propio) | ✅ |
| Publicar directo | ❌ | 🔸 solo si política = directa | ✅ | ✅ |
| Retirar publicación | ❌ | ❌ | ✅ de su oficina | ✅ |
| Eliminar | ❌ | ❌ | ❌ (retirar en su lugar) | 🔸 solo borradores sin historial |
| Cambiar oficina de origen | ❌ | ❌ | ❌ | ❌ |

Reglas adicionales:

- La oficina de origen se asigna en servidor desde el usuario; nunca desde el payload.
- Las publicaciones creadas por `admin_oficina` no requieren aprobación propia.
- Cambiar la política de publicación de una oficina no modifica publicaciones existentes.
- Registrar en cada cambio de estado: quién actuó, cuándo y motivo cuando aplique.

## 7. Multimedia

| Operación | visitante | empleado | admin_oficina | admin_regional |
|---|---|---|---|---|
| Leer archivo público en uso o publicado | ✅ | ✅ | ✅ | ✅ |
| Leer archivo privado (documentos internos, datos de beneficiarios) | ❌ | 🔸 si es de su oficina | ✅ de su oficina | ✅ |
| Subir archivo | ❌ | ✅ | ✅ | ✅ |
| Editar metadatos (propios o de su oficina) | ❌ | ✅ propios | ✅ de su oficina | ✅ |
| Reutilizar archivo de otra oficina | ❌ | ❌ | ❌ | ✅ |
| Eliminar archivo sin referencias | ❌ | ❌ | ✅ de su oficina (pasa a papelera) | ✅ |
| Eliminar archivo con referencias | ❌ | ❌ | ❌ | ❌ (bloqueado, debe quitarse la referencia primero) |

## 8. Ubicaciones y puntos de recepción

| Operación | visitante | empleado | admin_oficina | admin_regional |
|---|---|---|---|---|
| Leer ubicación activa (pública) | ✅ | ✅ | ✅ | ✅ |
| Crear ubicación | ❌ | ❌ | ✅ | ✅ |
| Editar ubicación propia | ❌ | ❌ | ✅ | ✅ |
| Editar ubicación de otra oficina | ❌ | ❌ | ❌ | ✅ |
| Vincular punto a evento | ❌ | ❌ | ✅ si es responsable o participante aceptado del evento, para sus propios puntos | ✅ |
| Desactivar ubicación | ❌ | ❌ | ✅ propia | ✅ |

## 9. Beneficiarios

| Operación | visitante | empleado | admin_oficina | admin_regional |
|---|---|---|---|---|
| Ver datos públicos de beneficiario vinculado a evento publicado | ✅ | ✅ | ✅ | ✅ |
| Ver datos internos | ❌ | ❌ | 🔸 si la oficina es responsable del evento | ✅ |
| Ver datos personales de personas físicas | ❌ | ❌ | ❌ | 🔸 solo con justificación y registro de acceso |
| Administrar beneficiario | ❌ | ❌ | 🔸 si R=O del evento | ✅ |

Regla: los datos de menores nunca se exponen públicamente; la publicación de imágenes identificables requiere autorización registrada (`autorizacionImagen`).

## 10. Auditoría y notificaciones

| Operación | visitante | empleado | admin_oficina | admin_regional |
|---|---|---|---|---|
| Crear registro de auditoría | sistema | sistema | sistema | sistema |
| Leer auditoría | ❌ | ❌ | ✅ de su oficina | ✅ global |
| Editar / borrar auditoría | ❌ | ❌ | ❌ | ❌ |
| Leer notificaciones | ❌ | ✅ propias | ✅ propias | ✅ propias |
| Marcar como leída | ❌ | ✅ propia | ✅ propia | ✅ propia |

## 11. Configuración del sitio

| Operación | visitante | empleado | admin_oficina | admin_regional |
|---|---|---|---|---|
| Leer configuración pública (hero, textos) | ✅ | ✅ | ✅ | ✅ |
| Editar hero y textos institucionales | ❌ | ❌ | ❌ | ✅ |
| Editar categorías del portal | ❌ | ❌ | ❌ | ✅ |
| Editar política de publicación de su oficina | ❌ | ❌ | ✅ | ✅ |

## 12. Requisitos transversales de implementación

1. **Access control por colección** en `src/access/` con helpers: `isRegional`, `isOfficeAdmin`, `isEmployee`, `sameOffice(field)`, `isAcceptedParticipant(eventField)`, `isResponsible(eventField)`, `publicPublished`.
2. **Filtros `where` por oficina** para lecturas que devuelven listas (no solo booleanos), para evitar fugas por listado.
3. **Campos protegidos** (`role`, `office`, `responsibleOffice`, `author`, `reviewedBy`, `status` de participación) con `access.update` restringido y validación en `beforeChange`.
4. **Desactivación** = campo `active: false`. Login rechaza usuarios inactivos en `Users.auth` (hook `beforeLogin`).
5. **Auditoría** por hook en todas las colecciones de la tabla de auditoría; `audit-logs` sin `update` ni `delete` para nadie.
6. **Pruebas**: cada celda ✅/❌ de las tablas 3 a 11 tiene al menos una prueba automatizada; cada 🔸 tiene pruebas para ambos lados de la condición.
