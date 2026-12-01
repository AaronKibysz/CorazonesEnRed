import type { CollectionConfig, Where } from 'payload'

import { actorDe, esRegional, relacionId } from '../access/actor'
import { auditarCambios } from '../hooks/auditoria'
import { prohibido } from '../lib/errores'

const ESTADOS_PUBLICACION = [
  { label: 'Borrador', value: 'borrador' },
  { label: 'Pendiente de revisión', value: 'pendiente_revision' },
  { label: 'Cambios solicitados', value: 'cambios_solicitados' },
  { label: 'Rechazado', value: 'rechazado' },
  { label: 'Programado', value: 'programado' },
  { label: 'Publicado', value: 'publicado' },
  { label: 'Retirado', value: 'retirado' },
]

export const EventUpdates: CollectionConfig = {
  slug: 'event-updates',
  labels: {
    singular: 'Novedad',
    plural: 'Novedades',
  },
  admin: {
    group: 'Contenidos',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'evento', 'oficina', 'estadoPublicacion', 'fecha'],
  },
  access: {
    create: ({ req }) => {
      const actor = actorDe(req)
      if (!actor) return false
      return actor.rol === 'admin_regional' || actor.rol === 'admin_oficina' || actor.rol === 'empleado'
    },
    read: ({ req }) => {
      if (esRegional(req)) return true
      const actor = actorDe(req)
      const publico: Where = {
        and: [{ estadoPublicacion: { equals: 'publicado' } }],
      }
      if (!actor || !actor.oficinaId) return publico
      return {
        or: [
          publico,
          { oficina: { equals: actor.oficinaId } },
        ],
      }
    },
    update: ({ req }) => {
      if (esRegional(req)) return true
      const actor = actorDe(req)
      if (!actor?.oficinaId) return false
      return { oficina: { equals: actor.oficinaId } }
    },
    delete: () => false,
  },
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        const actor = actorDe(req)
        if (operation === 'create' && actor) {
          if (!data.oficina) data.oficina = actor.oficinaId
          if (!data.autor) data.autor = actor.id
        }
        if (actor && actor.rol !== 'admin_regional') {
          // un empleado/admin de oficina no puede cambiar la oficina de origen
          if (data.oficina !== undefined) {
            // permitir solo si coincide con su oficina
            if (relacionId(data.oficina) !== actor.oficinaId) {
              throw prohibido('No se puede cambiar la oficina de origen de una publicación.')
            }
          }
        }
        if (!data.estadoPublicacion) data.estadoPublicacion = 'borrador'
        return data
      },
    ],
    afterChange: [
      auditarCambios({
        entidad: 'novedades',
        oficinaDe: (doc) => relacionId(doc.oficina),
      }),
    ],
  },
  fields: [
    {
      name: 'titulo',
      type: 'text',
      required: true,
      label: 'Título',
    },
    {
      name: 'descripcionCorta',
      type: 'textarea',
      label: 'Descripción corta',
    },
    {
      name: 'contenido',
      type: 'richText',
      label: 'Contenido',
    },
    {
      name: 'evento',
      type: 'relationship',
      relationTo: 'events',
      required: true,
      label: 'Evento',
    },
    {
      name: 'oficina',
      type: 'relationship',
      relationTo: 'oficinas',
      label: 'Oficina de origen',
      admin: { readOnly: true },
    },
    {
      name: 'autor',
      type: 'relationship',
      relationTo: 'users',
      label: 'Autor',
      admin: { readOnly: true },
    },
    {
      name: 'fecha',
      type: 'date',
      label: 'Fecha',
    },
    {
      name: 'media',
      type: 'relationship',
      relationTo: 'media',
      hasMany: true,
      label: 'Archivos multimedia',
    },
    {
      name: 'estadoPublicacion',
      type: 'select',
      defaultValue: 'borrador',
      label: 'Estado de publicación',
      options: ESTADOS_PUBLICACION,
    },
    {
      name: 'programadaPara',
      type: 'date',
      label: 'Programada para',
    },
    {
      name: 'revision',
      type: 'group',
      label: 'Revisión',
      fields: [
        {
          name: 'revisadaPor',
          type: 'relationship',
          relationTo: 'users',
          label: 'Revisada por',
        },
        {
          name: 'fechaRevision',
          type: 'date',
          label: 'Fecha de revisión',
        },
        {
          name: 'comentario',
          type: 'textarea',
          label: 'Comentario',
        },
      ],
    },
  ],
}