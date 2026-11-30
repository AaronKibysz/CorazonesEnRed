# ADR-0005 — Aislamiento entre oficinas mediante access control en backend

**Estado:** Propuesta

## Contexto

Cada oficina administra su información de forma independiente, pero los eventos son compartidos entre oficinas. El brief exige aislamiento real de datos, no solo ocultamiento en la interfaz, y pruebas que demuestren que no hay acceso cruzado.

## Decisión

1. **Access control por colección** en `src/access/`, con helpers reutilizables (`isRegional`, `isOfficeAdmin`, `sameOffice`, `isResponsibleOffice`, `isAcceptedParticipant`, `publicPublished`).
2. **Lecturas de listas con filtro `where`** derivado del usuario, para que el resultado nunca incluya registros ajenos (evita fugas por conteos o paginación).
3. **Campos sensibles protegidos**: `rol`, `oficina`, `oficinaResponsable`, `autor`, `oficina de origen`, `estado de participación` y `revisadaPor` no se pueden modificar desde la API ni la UI salvo por el actor autorizado; se validan en `beforeChange`.
4. **Identidad derivada en servidor**: los hooks `beforeValidate`/`beforeChange` asignan `oficina`, `autor` y `creadoPor` desde `req.user`. Valores enviados por el cliente se ignoran o rechazan.
5. **Local API del portal público** con `overrideAccess: false` y usuario anónimo. Cualquier `overrideAccess: true` debe estar justificado en el código y en la documentación.
6. **Auditoría** en `audit-logs` por hook, incluyendo intentos denegados cuando sea relevante.
7. **Suite de pruebas de aislamiento** obligatoria: para cada colección, un usuario de la oficina A intenta leer, crear, actualizar, borrar y relacionar registros de la oficina B; el resultado esperado es denegación o registro invisible. Es criterio de salida de la Fase 1 y bloquea el avance si falla.

## Alternativas

| Alternativa | Motivo de descarte |
|---|---|
| Ocultar en frontend | Insuficiente según el brief |
| Base de datos separada por oficina (multi-tenant) | Desproporcionado para una organización centralizada y complica eventos compartidos |
| Row-Level Security de PostgreSQL | Potente, pero Payload gestiona su propio acceso a la base y el modelo de permisos quedaría fuera del CMS; se evalúa como defensa en profundidad en fases posteriores |
| Un solo rol con banderas | Dificulta auditar y razonar sobre permisos |

## Consecuencias

- Cada colección requiere pruebas de permisos explícitas.
- Las consultas del portal público pueden ser ligeramente más lentas por filtros adicionales; se mitiga con índices en `oficina`, `evento` y `estadoPublicacion`.
- Introducir multi-oficina por usuario (`memberships`) exigirá reescribir los helpers de `sameOffice`; por eso toda comprobación pasa por helpers y no por comparaciones directas.
