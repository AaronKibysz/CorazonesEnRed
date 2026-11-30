import type { Payload } from 'payload'

/**
 * Datos FICTICIOS para desarrollo local. Nunca se ejecutan en producción
 * (ver `scripts/payload-herramientas.ts`). Las contraseñas son solo locales.
 */
export const PASSWORD_DESARROLLO = 'DesarrolloLocal-2026!'

const oficinasFicticias = [
  { slug: 'central-dev', nombre: 'Oficina Central (ficticia)', ciudad: 'Mendoza' },
  { slug: 'norte-dev', nombre: 'Oficina Norte (ficticia)', ciudad: 'Godoy Cruz' },
] as const

const usuariosFicticios = [
  { email: 'regional@dev.local', nombre: 'Regional', apellido: 'Ficticio', rol: 'admin_regional', oficina: null },
  { email: 'admin.central@dev.local', nombre: 'Admin', apellido: 'Central', rol: 'admin_oficina', oficina: 'central-dev' },
  { email: 'empleado.central@dev.local', nombre: 'Empleado', apellido: 'Central', rol: 'empleado', oficina: 'central-dev' },
  { email: 'admin.norte@dev.local', nombre: 'Admin', apellido: 'Norte', rol: 'admin_oficina', oficina: 'norte-dev' },
  { email: 'empleado.norte@dev.local', nombre: 'Empleado', apellido: 'Norte', rol: 'empleado', oficina: 'norte-dev' },
] as const

export async function sembrarDatosDesarrollo(payload: Payload): Promise<void> {
  const oficinaIds = new Map<string, number>()

  for (const oficina of oficinasFicticias) {
    const existente = await payload.find({
      collection: 'oficinas',
      where: { slug: { equals: oficina.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const registro =
      existente.docs[0] ??
      (await payload.create({
        collection: 'oficinas',
        overrideAccess: true,
        data: {
          nombre: oficina.nombre,
          slug: oficina.slug,
          ciudad: oficina.ciudad,
          provincia: 'Mendoza',
          pais: 'Argentina',
          activa: true,
          politicaPublicacion: 'aprobacion',
        },
      }))
    oficinaIds.set(oficina.slug, registro.id)
  }

  for (const usuario of usuariosFicticios) {
    const existente = await payload.find({
      collection: 'users',
      where: { email: { equals: usuario.email } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (existente.docs.length > 0) continue

    await payload.create({
      collection: 'users',
      overrideAccess: true,
      data: {
        email: usuario.email,
        password: PASSWORD_DESARROLLO,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        rol: usuario.rol,
        oficina: usuario.oficina ? oficinaIds.get(usuario.oficina) : undefined,
        activo: true,
      },
    })
  }
}
