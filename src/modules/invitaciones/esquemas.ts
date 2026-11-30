import { z } from 'zod'

export const esquemaCrearInvitacion = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email('Ingresá un correo electrónico válido.')),
  rol: z.enum(['empleado', 'admin_oficina']),
  oficinaId: z.number().int().positive().optional(),
})

export const esquemaAceptarInvitacion = z.object({
  token: z.string().min(20, 'La invitación no es válida.'),
  nombre: z.string().trim().min(1, 'Ingresá tu nombre.').max(80),
  apellido: z.string().trim().min(1, 'Ingresá tu apellido.').max(80),
  password: z.string().min(12, 'La contraseña debe tener al menos 12 caracteres.').max(128),
})

export type DatosCrearInvitacion = z.infer<typeof esquemaCrearInvitacion>
export type DatosAceptarInvitacion = z.infer<typeof esquemaAceptarInvitacion>
