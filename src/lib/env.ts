import { z } from 'zod'

const esquema = z.object({
  DATABASE_URL: z.string().min(1, 'DATABASE_URL es obligatoria'),
  PAYLOAD_SECRET: z.string().min(32, 'PAYLOAD_SECRET debe tener al menos 32 caracteres'),
  NEXT_PUBLIC_SITE_URL: z.url('NEXT_PUBLIC_SITE_URL debe ser una URL válida'),
  RESEND_API_KEY: z.string().optional(),
  EMAIL_FROM: z.string().default('RED RE/MAX Mendoza Solidaria <no-reply@example.com>'),
})

export type Entorno = z.infer<typeof esquema>

export function leerEntorno(origen: Record<string, string | undefined> = process.env): Entorno {
  const resultado = esquema.safeParse(origen)
  if (!resultado.success) {
    const campos = resultado.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    throw new Error(`Configuración de entorno inválida:\n${campos.join('\n')}`)
  }
  return resultado.data
}
