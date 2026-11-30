# ADR-0004 — Correo transaccional con Resend

**Estado:** Propuesta

## Contexto

Se necesitan correos para invitaciones de empleados, invitaciones a eventos, aceptaciones, cambios de estado, recuperación de contraseña y avisos administrativos. Deben enviarse desde un dominio institucional y no bloquear la operación si el proveedor falla.

## Decisión

- **Resend** mediante `@payloadcms/email-resend`, que es el adaptador oficial de Payload.
- Dominio de envío institucional con registros SPF, DKIM y DMARC configurados.
- Plantillas en `src/services/email/` con textos en español, sin HTML de usuario sin escapar.
- Envío **fuera de la transacción** de la operación principal (cola de Payload Jobs o envío posterior) para que un fallo de correo no revierta una invitación ni una aprobación. Los fallos se registran y se reintentan.
- Las notificaciones internas (`notifications`) se crean siempre; el correo es un canal adicional y deduplicado por clave.

## Alternativas

| Alternativa | Motivo |
|---|---|
| Brevo | Alternativa sólida con plan gratuito; adaptador de Payload no oficial en el mismo nivel. Queda como reserva |
| Amazon SES | Muy económico, pero requiere más configuración de cuenta y reputación |
| SMTP genérico | Menos entregabilidad y observabilidad |

Verificar planes y límites vigentes de Resend antes de contratar.

## Consecuencias

- Requiere acceso al DNS del dominio institucional.
- Los enlaces de invitación contienen tokens de un solo uso; caducan y no se registran en logs.
- Pruebas: envío simulado en tests; nunca enviar correos reales desde el entorno de desarrollo.
