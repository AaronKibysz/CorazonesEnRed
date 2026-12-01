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

export const News: CollectionConfig = {
  slug: 'news',
  labels: {
    singular: 'Noticia',
    plural: 'Noticias',
  },
  admin: {
    group: 'Contenidos',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'oficina', 'estadoPublicacion', 'fecha'],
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
      const publico: Where = { estadoPublicacion: { equals: 'publicado' } }
      if (!actor || !actor.oficinaId) return publico
      return { or: [publico, { oficina: { equals: actor.oficinaId } }] }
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
        if (actor && actor.rol !== 'admin_regional' && data.oficina !== undefined) {
          if (relacionId(data.oficina) !== actor.oficinaId) {
            throw prohibido('No se puede cambiar la oficina de origen de una publicación.')
          }
        }
        if (!data.estadoPublicacion) data.estadoPublicacion = 'borrador'
        return data
      },
    ],
    afterChange: [
      auditarCambios({
        entidad: 'noticias',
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
      name: 'descripcion',
      type: 'textarea',
      label: 'Descripción',
    },
    {
      name: 'contenido',
      type: 'richText',
      label: 'Contenido',
    },
    {
      name: 'imagenPrincipal',
      type: 'relationship',
      relationTo: 'media',
      label: 'Imagen principal',
    },
    {
      name: 'galeria',
      type: 'relationship',
      relationTo: 'galleries',
      label: 'Galería asociada',
    },
    {
      name: 'categoria',
      type: 'relationship',
      relationTo: 'event-categories',
      label: 'Categoría',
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
      name: 'evento',
      type: 'relationship',
      relationTo: 'events',
      label: 'Evento relacionado (opcional)',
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
  ],
}