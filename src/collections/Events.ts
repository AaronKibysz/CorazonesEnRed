import { Forbidden, ValidationError, type CollectionConfig, type Where } from 'payload'

import { actorDe, esRegional, relacionId } from '../access/actor'
import { condicionLecturaEventos } from '../access/eventos'
import { auditarCambios } from '../hooks/auditoria'
import { prohibido } from '../lib/errores'

export const Events: CollectionConfig = {
  slug: 'events',
  labels: {
    singular: 'Evento',
    plural: 'Eventos',
  },
  admin: {
    group: 'Campañas',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'estadoPublicacion', 'estadoEvento', 'oficinaResponsable', 'fechaInicio'],
  },
  access: {
    create: ({ req }) => {
      const actor = actorDe(req)
      if (!actor) return false
      return actor.rol === 'admin_regional' || actor.rol === 'admin_oficina'
    },
    read: ({ req }) => condicionLecturaEventos(req),
    update: async ({ req, id }) => {
      if (esRegional(req)) return true
      const actor = actorDe(req)
      if (!actor?.oficinaId || actor.rol !== 'admin_oficina') return false
      if (id != null) {
        try {
          const evento = (await req.payload.findByID({
            collection: 'events',
            id,
            depth: 0,
            overrideAccess: true,
          })) as unknown as Record<string, unknown>
          return relacionId(evento?.oficinaResponsable) === actor.oficinaId
        } catch {
          return false
        }
      }
      return { oficinaResponsable: { equals: actor.oficinaId } }
    },
    delete: () => false,
  },
  hooks: {
    beforeChange: [
      ({ data, operation, req, originalDoc }) => {
        const actor = actorDe(req)
        // oficinaResponsable se deriva del creador si no es regional.
        if (operation === 'create') {
          if (actor && actor.rol !== 'admin_regional') {
            data.oficinaResponsable = actor.oficinaId
          }
          if (!data.oficinaResponsable) {
            throw new ValidationError({
              collection: 'events',
              errors: [{ message: 'El evento requiere una oficina responsable.', path: 'oficinaResponsable' }],
            })
          }
          if (!data.estadoPublicacion) data.estadoPublicacion = 'borrador'
          if (!data.estadoEvento) data.estadoEvento = 'proximo'
        } else if (actor && actor.rol !== 'admin_regional') {
          // Un admin de oficina no puede cambiar la oficina responsable.
          if (
            data.oficinaResponsable !== undefined &&
            relacionId(data.oficinaResponsable) !== relacionId(originalDoc?.oficinaResponsable)
          ) {
            throw prohibido('Solo un administrador general puede cambiar la oficina responsable.')
          }
        }
        // Validación de fechas confirmadas.
        if (data.sinFechaInicio === false && !data.fechaInicio) {
          throw new ValidationError({
            collection: 'events',
            errors: [{ message: 'Si el evento tiene fecha de inicio, debe indicarse.', path: 'fechaInicio' }],
          })
        }
        if (data.sinFechaFin === false && !data.fechaFin) {
          throw new ValidationError({
            collection: 'events',
            errors: [{ message: 'Si el evento tiene fecha de fin, debe indicarse.', path: 'fechaFin' }],
          })
        }
        return data
      },
    ],
    afterChange: [
      auditarCambios({
        entidad: 'eventos',
        oficinaDe: (doc) => relacionId(doc.oficinaResponsable),
      }),
    ],
  },
  fields: [
    {
      name: 'nombre',
      type: 'text',
      required: true,
      label: 'Nombre',
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      label: 'Identificador (slug)',
    },
    {
      name: 'portada',
      type: 'relationship',
      relationTo: 'media',
      label: 'Imagen de portada',
      admin: {
        description: 'Fotografía principal de la campaña en el portal público.',
        position: 'sidebar',
      },
    },
    {
      name: 'resumenBreve',
      type: 'textarea',
      label: 'Resumen breve',
    },
    {
      name: 'descripcionCompleta',
      type: 'richText',
      label: 'Descripción completa',
    },
    {
      name: 'objetivos',
      type: 'richText',
      label: 'Objetivos',
    },
    {
      name: 'categoria',
      type: 'relationship',
      relationTo: 'event-categories',
      label: 'Categoría',
    },
    {
      name: 'etiquetas',
      type: 'array',
      label: 'Etiquetas',
      fields: [
        {
          name: 'valor',
          type: 'text',
          required: true,
          label: 'Etiqueta',
        },
      ],
    },
    {
      name: 'destacados',
      type: 'array',
      label: 'Destacados',
      fields: [
        {
          name: 'texto',
          type: 'text',
          required: true,
          label: 'Texto destacado',
        },
      ],
    },
    {
      name: 'mensajePrincipal',
      type: 'text',
      label: 'Mensaje principal',
    },
    {
      name: 'estadoPublicacion',
      type: 'select',
      defaultValue: 'borrador',
      label: 'Estado de publicación',
      options: [
        { label: 'Borrador', value: 'borrador' },
        { label: 'Programado', value: 'programado' },
        { label: 'Publicado', value: 'publicado' },
        { label: 'Archivado', value: 'archivado' },
      ],
    },
    {
      name: 'visibilidadPublica',
      type: 'checkbox',
      defaultValue: true,
      label: 'Visible públicamente',
    },
    {
      name: 'fechaProgramada',
      type: 'date',
      label: 'Fecha programada de publicación',
    },
    // Fechas
    {
      name: 'sinFechaInicio',
      type: 'checkbox',
      defaultValue: false,
      label: 'Sin fecha de inicio confirmada',
    },
    {
      name: 'fechaInicio',
      type: 'date',
      label: 'Fecha de inicio',
    },
    {
      name: 'sinFechaFin',
      type: 'checkbox',
      defaultValue: false,
      label: 'Sin fecha de fin confirmada',
    },
    {
      name: 'fechaFin',
      type: 'date',
      label: 'Fecha de fin',
    },
    {
      name: 'fechaEfectivaFin',
      type: 'date',
      label: 'Fecha efectiva de fin',
    },
    // Cronograma (hitos embebidos)
    {
      name: 'hitos',
      type: 'array',
      label: 'Cronograma (hitos)',
      fields: [
        {
          name: 'titulo',
          type: 'text',
          required: true,
          label: 'Título',
        },
        {
          name: 'fecha',
          type: 'date',
          required: true,
          label: 'Fecha',
        },
        {
          name: 'hora',
          type: 'text',
          label: 'Hora',
        },
        {
          name: 'descripcion',
          type: 'textarea',
          label: 'Descripción',
        },
        {
          name: 'orden',
          type: 'number',
          defaultValue: 0,
          label: 'Orden',
        },
      ],
    },
    // Lugares
    {
      name: 'lugares',
      type: 'relationship',
      relationTo: 'locations',
      hasMany: true,
      label: 'Lugares relacionados',
    },
    // Oficinas
    {
      name: 'oficinaResponsable',
      type: 'relationship',
      relationTo: 'oficinas',
      required: true,
      label: 'Oficina responsable',
      admin: {
        description: 'Se deriva automáticamente del creador. Solo un administrador general puede cambiarla.',
      },
    },
    {
      name: 'estadoEvento',
      type: 'select',
      defaultValue: 'proximo',
      label: 'Estado del evento',
      options: [
        { label: 'Próximo', value: 'proximo' },
        { label: 'Activo', value: 'activo' },
        { label: 'Finalizado', value: 'finalizado' },
        { label: 'Cancelado', value: 'cancelado' },
      ],
      admin: {
        description: 'Cambios de estado requieren confirmación explícita y generan auditoría.',
      },
    },
    // Donaciones
    {
      name: 'tiposDonacion',
      type: 'relationship',
      relationTo: 'donation-types',
      hasMany: true,
      label: 'Tipos de donación aceptados',
    },
    {
      name: 'articulosSolicitados',
      type: 'array',
      label: 'Artículos solicitados',
      fields: [
        {
          name: 'donationType',
          type: 'relationship',
          relationTo: 'donation-types',
          label: 'Tipo de donación',
        },
        {
          name: 'descripcion',
          type: 'textarea',
          label: 'Descripción',
        },
        {
          name: 'condiciones',
          type: 'textarea',
          label: 'Condiciones',
        },
        {
          name: 'restricciones',
          type: 'textarea',
          label: 'Restricciones',
        },
        {
          name: 'instrucciones',
          type: 'textarea',
          label: 'Instrucciones',
        },
        {
          name: 'objetivoCantidad',
          type: 'number',
          label: 'Cantidad objetivo (opcional)',
        },
      ],
    },
    {
      name: 'periodoRecepcion',
      type: 'group',
      label: 'Período de recepción',
      fields: [
        {
          name: 'inicio',
          type: 'date',
          label: 'Inicio',
        },
        {
          name: 'fin',
          type: 'date',
          label: 'Fin',
        },
      ],
    },
    // Información adicional
    {
      name: 'preguntasFrecuentes',
      type: 'array',
      label: 'Preguntas frecuentes',
      fields: [
        {
          name: 'pregunta',
          type: 'text',
          required: true,
          label: 'Pregunta',
        },
        {
          name: 'respuesta',
          type: 'textarea',
          required: true,
          label: 'Respuesta',
        },
      ],
    },
    {
      name: 'contactos',
      type: 'array',
      label: 'Contactos',
      fields: [
        {
          name: 'nombre',
          type: 'text',
          required: true,
          label: 'Nombre',
        },
        {
          name: 'cargo',
          type: 'text',
          label: 'Cargo',
        },
        {
          name: 'email',
          type: 'email',
          label: 'Correo',
        },
        {
          name: 'telefono',
          type: 'text',
          label: 'Teléfono',
        },
      ],
    },
    {
      name: 'enlaces',
      type: 'array',
      label: 'Enlaces',
      fields: [
        {
          name: 'url',
          type: 'text',
          required: true,
          label: 'URL',
        },
        {
          name: 'tipo',
          type: 'select',
          defaultValue: 'otro',
          label: 'Tipo',
          options: [
            { label: 'Instagram', value: 'instagram' },
            { label: 'Web', value: 'web' },
            { label: 'Otro', value: 'otro' },
          ],
        },
      ],
    },
    {
      name: 'aclaraciones',
      type: 'textarea',
      label: 'Aclaraciones',
    },
    {
      name: 'logistica',
      type: 'richText',
      label: 'Logística',
    },
    {
      name: 'secciones',
      type: 'array',
      label: 'Secciones adicionales',
      fields: [
        {
          name: 'titulo',
          type: 'text',
          required: true,
          label: 'Título',
        },
        {
          name: 'contenido',
          type: 'richText',
          label: 'Contenido',
        },
      ],
    },
    // Resultados
    {
      name: 'resultados',
      type: 'group',
      label: 'Resultados',
      fields: [
        {
          name: 'resultado',
          type: 'richText',
          label: 'Resultado',
        },
        {
          name: 'cantidadDonaciones',
          type: 'number',
          label: 'Cantidad de donaciones recibidas',
        },
        {
          name: 'cantidadArticulos',
          type: 'number',
          label: 'Cantidad de artículos recibidos',
        },
        {
          name: 'beneficiariosAlcanzados',
          type: 'number',
          label: 'Beneficiarios alcanzados',
        },
        {
          name: 'institucionesBeneficiadas',
          type: 'number',
          label: 'Instituciones beneficiadas',
        },
        {
          name: 'fechaEntrega',
          type: 'date',
          label: 'Fecha de entrega',
        },
        {
          name: 'observaciones',
          type: 'textarea',
          label: 'Observaciones',
        },
        {
          name: 'estadoVerificacion',
          type: 'select',
          defaultValue: 'pendiente',
          label: 'Estado de verificación',
          options: [
            { label: 'Pendiente', value: 'pendiente' },
            { label: 'Confirmado', value: 'confirmado' },
          ],
        },
        {
          name: 'informeCierrePublicado',
          type: 'checkbox',
          defaultValue: false,
          label: 'Informe de cierre publicado',
        },
      ],
    },
  ],
}