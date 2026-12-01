import type { Payload } from 'payload'
import sharp from 'sharp'

/**
 * Datos FICTICIOS para desarrollo local. Nunca se ejecutan en producción
 * (ver `scripts/payload-herramientas.ts`). Las contraseñas son solo locales.
 *
 * Todo lo que crea esta función está marcado como "(ficticio)" en los textos
 * visibles para que nunca se confunda con contenido real.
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

/**
 * Genera una imagen PNG simple (degradado con iniciales) para simular
 * fotografías de campañas sin depender de archivos externos.
 */
async function imagenDePrueba(iniciales: string, colorA: string, colorB: string): Promise<Buffer> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${colorA}"/>
        <stop offset="100%" stop-color="${colorB}"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="800" fill="url(#g)"/>
    <text x="600" y="440" font-family="Arial, sans-serif" font-size="200" font-weight="bold"
      fill="rgba(255,255,255,0.92)" text-anchor="middle">${iniciales}</text>
  </svg>`
  return sharp(Buffer.from(svg)).png().toBuffer()
}

async function mediaExistente(payload: Payload, filename: string) {
  const res = await payload.find({
    collection: 'media',
    where: { filename: { equals: filename } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return res.docs[0]
}

async function crearMedia(
  payload: Payload,
  args: { filename: string; iniciales: string; colorA: string; colorB: string; alt: string },
) {
  const existente = await mediaExistente(payload, args.filename)
  if (existente) return existente.id

  const data = await imagenDePrueba(args.iniciales, args.colorA, args.colorB)
  const creado = await payload.create({
    collection: 'media',
    overrideAccess: true,
    data: {
      alt: args.alt,
      tipo: 'imagen',
      visibilidad: 'publico',
      estado: 'activo',
    },
    file: {
      data,
      mimetype: 'image/png',
      name: args.filename,
      size: data.length,
    },
  })
  return creado.id
}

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

  // ---------------------------------------------------------------------
  // Contenido de DEMOSTRACIÓN (ficticio, solo local).
  // ---------------------------------------------------------------------
  const oficinaCentral = oficinaIds.get('central-dev')
  const oficinaNorte = oficinaIds.get('norte-dev')
  if (!oficinaCentral || !oficinaNorte) return

  const usuarioRegional = await payload.find({
    collection: 'users',
    where: { email: { equals: 'regional@dev.local' } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  const autorRegional = usuarioRegional.docs[0]?.id

  // Imágenes de prueba.
  const portadaHero = await crearMedia(payload, {
    filename: 'demo-hero.png',
    iniciales: 'CR',
    colorA: '#0038A0',
    colorB: '#101010',
    alt: 'Imagen de prueba del hero (ficticia)',
  })
  const portadaCampania1 = await crearMedia(payload, {
    filename: 'demo-campania-1.png',
    iniciales: '01',
    colorA: '#D81828',
    colorB: '#7a0d16',
    alt: 'Imagen de prueba de campaña (ficticia)',
  })
  const portadaCampania2 = await crearMedia(payload, {
    filename: 'demo-campania-2.png',
    iniciales: '02',
    colorA: '#0038A0',
    colorB: '#001f5c',
    alt: 'Imagen de prueba de campaña (ficticia)',
  })
  const portadaCampania3 = await crearMedia(payload, {
    filename: 'demo-campania-3.png',
    iniciales: '03',
    colorA: '#484850',
    colorB: '#101010',
    alt: 'Imagen de prueba de campaña (ficticia)',
  })
  const portadaNoticia = await crearMedia(payload, {
    filename: 'demo-noticia-1.png',
    iniciales: 'N1',
    colorA: '#0038A0',
    colorB: '#D81828',
    alt: 'Imagen de prueba de noticia (ficticia)',
  })
  const portadaGaleria = await crearMedia(payload, {
    filename: 'demo-galeria-1.png',
    iniciales: 'G1',
    colorA: '#D81828',
    colorB: '#0038A0',
    alt: 'Imagen de prueba de galería (ficticia)',
  })

  // Categorías.
  const categorias = [
    { slug: 'alimentos-dev', nombre: 'Alimentos (ficticia)', orden: 1 },
    { slug: 'ropa-invierno-dev', nombre: 'Ropa de invierno (ficticia)', orden: 2 },
  ]
  const categoriaIds = new Map<string, number>()
  for (const categoria of categorias) {
    const existente = await payload.find({
      collection: 'event-categories',
      where: { slug: { equals: categoria.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const registro =
      existente.docs[0] ??
      (await payload.create({
        collection: 'event-categories',
        overrideAccess: true,
        data: { ...categoria, activa: true },
      }))
    categoriaIds.set(categoria.slug, registro.id)
  }

  // Campañas.
  const campanias = [
    {
      slug: 'coleccion-alimentos-dev',
      nombre: 'Colecta de alimentos (ficticia)',
      resumenBreve:
        'Campaña ficticia de recolección de alimentos no perecederos para familias de la zona. Datos de prueba.',
      portada: portadaCampania1,
      categoria: 'alimentos-dev',
      oficina: oficinaCentral,
      fechaInicio: '2026-06-01',
      fechaFin: '2026-06-30',
      hitos: [
        { titulo: 'Apertura de puntos (ficticio)', fecha: '2026-06-01', orden: 1 },
        { titulo: 'Entrega intermedia (ficticia)', fecha: '2026-06-15', orden: 2 },
        { titulo: 'Cierre y reparto (ficticio)', fecha: '2026-06-30', orden: 3 },
      ],
      preguntas: [
        { pregunta: '¿Qué artículos se aceptan? (ficticio)', respuesta: 'Arroz, aceite, fideos y conservas. Datos de prueba.' },
        { pregunta: '¿Puedo donar desde mi oficina? (ficticio)', respuesta: 'Sí, cada oficina de la red tiene un punto propio. Datos de prueba.' },
      ],
    },
    {
      slug: 'abrigo-invierno-dev',
      nombre: 'Abrigo para el invierno (ficticia)',
      resumenBreve:
        'Campaña ficticia de recolección de abrigos y frazadas para el invierno mendocino. Datos de prueba.',
      portada: portadaCampania2,
      categoria: 'ropa-invierno-dev',
      oficina: oficinaNorte,
      fechaInicio: '2026-05-10',
      fechaFin: '2026-07-15',
      hitos: [
        { titulo: 'Recolección (ficticia)', fecha: '2026-05-10', orden: 1 },
        { titulo: 'Clasificación (ficticia)', fecha: '2026-06-20', orden: 2 },
      ],
      preguntas: [
        { pregunta: '¿Los abrigos deben estar nuevos? (ficticio)', respuesta: 'No, pero en buen estado. Datos de prueba.' },
      ],
    },
    {
      slug: 'kits-escolares-dev',
      nombre: 'Kits escolares (ficticia)',
      resumenBreve:
        'Campaña ficticia de útiles escolares para el inicio del ciclo lectivo. Sin fecha confirmada. Datos de prueba.',
      portada: portadaCampania3,
      categoria: 'alimentos-dev',
      oficina: oficinaCentral,
      sinFechaInicio: true,
      sinFechaFin: true,
      hitos: [],
      preguntas: [],
    },
  ]

  const eventoIds = new Map<string, number>()
  for (const campania of campanias) {
    const existente = await payload.find({
      collection: 'events',
      where: { slug: { equals: campania.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (existente.docs[0]) {
      eventoIds.set(campania.slug, existente.docs[0].id)
      continue
    }
    const { categoria, oficina, hitos, preguntas, sinFechaInicio, sinFechaFin, ...datos } = campania
    const registro = await payload.create({
      collection: 'events',
      overrideAccess: true,
      data: {
        ...datos,
        portada: portadaCampania1,
        categoria: categoriaIds.get(categoria),
        oficinaResponsable: oficina,
        estadoPublicacion: 'publicado',
        visibilidadPublica: true,
        estadoEvento: 'activo',
        sinFechaInicio: sinFechaInicio ?? false,
        sinFechaFin: sinFechaFin ?? false,
        hitos,
        preguntasFrecuentes: preguntas,
        articulosSolicitados: [{ descripcion: 'Artículo de prueba (ficticio)', objetivoCantidad: 100 }],
      },
    })
    eventoIds.set(campania.slug, registro.id)
    // Reasigna la portada correspondiente.
    await payload.update({
      collection: 'events',
      id: registro.id,
      overrideAccess: true,
      data: { portada: campania.portada },
    })
  }

  // Ubicaciones y puntos de recepción.
  const ubicaciones = [
    { nombre: 'Oficina Central (ficticia)', ciudad: 'Mendoza', direccion: 'Av. San Martín 1234 (ficticio)' },
    { nombre: 'Oficina Norte (ficticia)', ciudad: 'Godoy Cruz', direccion: 'Calle Prueba 567 (ficticio)' },
    { nombre: 'Punto Plaza (ficticio)', ciudad: 'Mendoza', direccion: 'Plaza de los Artesanos (ficticio)' },
  ]
  const ubicacionIds = new Map<string, number>()
  for (const ubicacion of ubicaciones) {
    const existente = await payload.find({
      collection: 'locations',
      where: { nombre: { equals: ubicacion.nombre } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const registro =
      existente.docs[0] ??
      (await payload.create({
        collection: 'locations',
        overrideAccess: true,
        data: {
          nombre: ubicacion.nombre,
          tipo: 'oficina',
          direccion: ubicacion.direccion,
          ciudad: ubicacion.ciudad,
          provincia: 'Mendoza',
          pais: 'Argentina',
          activa: true,
          horarios: [{ dia: 'Lunes a viernes', desde: '09:00', hasta: '18:00' }],
        },
      }))
    ubicacionIds.set(ubicacion.nombre, registro.id)
  }

  const puntos = [
    { nombre: 'Recepción Central (ficticia)', ubicacion: 'Oficina Central (ficticia)', oficina: oficinaCentral, tipo: 'oficina' as const },
    { nombre: 'Recepción Norte (ficticia)', ubicacion: 'Oficina Norte (ficticia)', oficina: oficinaNorte, tipo: 'oficina' as const },
    { nombre: 'Punto Plaza (ficticio)', ubicacion: 'Punto Plaza (ficticio)', oficina: null, tipo: 'externo' as const },
  ]
  for (const punto of puntos) {
    const existente = await payload.find({
      collection: 'reception-points',
      where: { nombre: { equals: punto.nombre } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (existente.docs[0]) continue
    const idUbicacion = ubicacionIds.get(punto.ubicacion)
    if (!idUbicacion) continue
    await payload.create({
      collection: 'reception-points',
      overrideAccess: true,
      data: {
        nombre: punto.nombre,
        ubicacion: idUbicacion,
        tipo: punto.tipo,
        oficinaAsociada: punto.oficina ?? undefined,
        responsable: 'Contacto de prueba (ficticio)',
        contacto: '0261 000 0000 (ficticio)',
        horarios: [{ dia: 'Lunes a viernes', desde: '09:00', hasta: '13:00' }],
        activo: true,
      },
    })
  }

  // Novedades.
  const novedades = [
    {
      titulo: 'Arrancó la colecta de alimentos (ficticia)',
      evento: 'coleccion-alimentos-dev',
      oficina: oficinaCentral,
      fecha: '2026-06-03',
      media: [portadaCampania1],
      descripcionCorta: 'Primer avance de la campaña ficticia de recolección. Datos de prueba.',
    },
    {
      titulo: 'Segundo punto de recepción habilitado (ficticio)',
      evento: 'coleccion-alimentos-dev',
      oficina: oficinaNorte,
      fecha: '2026-06-10',
      media: [portadaCampania2],
      descripcionCorta: 'Ampliación de puntos ficticia. Datos de prueba.',
    },
    {
      titulo: 'Cierre de la colecta: resultados (ficticio)',
      evento: 'coleccion-alimentos-dev',
      oficina: oficinaCentral,
      fecha: '2026-06-30',
      media: [portadaCampania3],
      descripcionCorta: 'Resultado ficticio cargado manualmente. Pendiente de verificación. Datos de prueba.',
    },
  ]
  for (const novedad of novedades) {
    const existente = await payload.find({
      collection: 'event-updates',
      where: { titulo: { equals: novedad.titulo } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (existente.docs[0]) continue
    const { evento, media, ...datos } = novedad
    const idEvento = eventoIds.get(evento)
    if (!idEvento) continue
    await payload.create({
      collection: 'event-updates',
      overrideAccess: true,
      data: {
        ...datos,
        evento: idEvento,
        oficina: novedad.oficina,
        autor: autorRegional,
        media,
        estadoPublicacion: 'publicado',
      },
    })
  }

  // Noticias.
  const noticias = [
    {
      titulo: 'La red suma una nueva oficina (ficticia)',
      oficina: oficinaCentral,
      fecha: '2026-05-20',
      imagenPrincipal: portadaNoticia,
      descripcion: 'Noticia institucional ficticia de prueba.',
    },
    {
      titulo: 'Balance del primer semestre (ficticio)',
      oficina: oficinaNorte,
      fecha: '2026-06-15',
      imagenPrincipal: portadaGaleria,
      descripcion: 'Balance ficticio con datos cargados manualmente. Pendiente de verificación.',
    },
  ]
  for (const noticia of noticias) {
    const existente = await payload.find({
      collection: 'news',
      where: { titulo: { equals: noticia.titulo } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (existente.docs[0]) continue
    const { imagenPrincipal, ...datos } = noticia
    await payload.create({
      collection: 'news',
      overrideAccess: true,
      data: {
        ...datos,
        oficina: noticia.oficina,
        autor: autorRegional,
        imagenPrincipal,
        estadoPublicacion: 'publicado',
      },
    })
  }

  // Galería.
  const galeriaExistente = await payload.find({
    collection: 'galleries',
    where: { titulo: { equals: 'Galería de prueba (ficticia)' } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  if (galeriaExistente.docs.length === 0) {
    await payload.create({
      collection: 'galleries',
      overrideAccess: true,
      data: {
        titulo: 'Galería de prueba (ficticia)',
        descripcion: 'Imágenes generadas para validar el diseño. Datos de prueba.',
        tipo: 'fotos',
        fecha: '2026-06-01',
        oficina: oficinaCentral,
        autor: autorRegional,
        estado: 'publicado',
        portada: portadaGaleria,
        items: [
          { media: portadaCampania1, orden: 1, esPortada: true },
          { media: portadaCampania2, orden: 2 },
          { media: portadaCampania3, orden: 3 },
          { media: portadaNoticia, orden: 4 },
        ],
      },
    })
  }

  // Configuración del sitio.
  await payload.updateGlobal({
    slug: 'site-settings',
    overrideAccess: true,
    data: {
      hero: {
        titulo: 'Corazones en RED',
        subtitulo:
          'La red solidaria de oficinas RE/MAX Mendoza: campañas, puntos de donación y personas que hacen que las cosas sucedan.',
        imagen: portadaHero,
        textoBoton: 'Ver campañas',
        enlaceBoton: '/eventos',
      },
      mensajeCierre: 'Cada donación cuenta. Gracias por sumarte.',
      sobreNosotros: {
        titulo: 'Sobre nosotros',
        resumen:
          'Corazones en RED es la red solidaria de RED RE/MAX Mendoza: oficinas que sostienen campañas en su territorio.',
        imagen: portadaNoticia,
        contenido: {
          root: {
            type: 'root',
            children: [
              {
                type: 'paragraph',
                children: [
                  {
                    type: 'text',
                    text: 'Este es un párrafo de ejemplo para validar el diseño editorial. El contenido real se administra desde el CMS. Datos de prueba.',
                    format: '',
                  },
                ],
                format: '',
                version: 2,
              },
            ],
            direction: 'ltr',
            format: '',
            indent: 0,
            version: 2,
          },
        },
      },
      redes: [
        { nombre: 'Instagram', url: 'https://instagram.com/ejemplo' },
        { nombre: 'Facebook', url: 'https://facebook.com/ejemplo' },
      ],
      contacto: { email: 'contacto@ejemplo.local', telefono: '0261 000 0000' },
      pie: {
        descripcionInstitucional:
          'RED RE/MAX Mendoza Solidaria une a oficinas y personas para sostener iniciativas solidarias en la provincia de Mendoza. (Texto de prueba)',
        textoLegal: 'Todos los derechos reservados. (sitio de desarrollo)',
      },
    },
  })
}
