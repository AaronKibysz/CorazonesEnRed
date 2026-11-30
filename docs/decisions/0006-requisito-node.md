# ADR-0006 — Versión de Node.js requerida por Payload 3.94

**Estado:** Propuesta

## Contexto

Consulta al registro de npm (`payload@3.94.2`, `@payloadcms/next@3.94.2`): `engines.node` = `^22.23.5 || ^24.22.3 || >=26.13.1`. El equipo de desarrollo tiene **Node 24.10.0**, que no cumple esa condición. npm 11 no bloquea la instalación por defecto, pero Payload puede fallar en tiempo de ejecución o en su CLI.

## Decisión

- Fijar Node en `.nvmrc` con la versión `24.22.3` o superior de la línea 24 (o `22.23.5` de la línea 22, ambas compatibles).
- Declarar `"engines": { "node": "^22.23.5 || ^24.22.3 || >=26.13.1" }` en `package.json` y `engine-strict=true` en `.npmrc`.
- Actualizar Node en la máquina de desarrollo antes de ejecutar `create-payload-app` o cualquier instalación. **No se instala Node sin confirmación del responsable.**

## Alternativas

| Alternativa | Motivo de descarte |
|---|---|
| Quedarse en Node 24.10 y forzar instalación | Riesgo de comportamiento no soportado |
| Usar Payload versión anterior | Pierde correcciones de seguridad y compatibilidad con Next 16 |

## Consecuencias

- Requiere actualizar el runtime local y en CI/hosting.
- Todos los Dockerfiles y plataformas de despliegue deben usar la misma línea de Node.
