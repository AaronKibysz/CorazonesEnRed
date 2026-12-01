import type { CollectionConfig, Where } from 'payload'

import { actorDe, esRegional, relacionId } from '../access/actor'
import { auditarCambios } from '../hooks/auditoria'
import { prohibido } from '../lib/errores'

export const Galleries: CollectionConfig = {
  slug: 'galleries',
  labels: {
    singular: 'Galería',
    plural: 'Galerías',
  },
  admin: {
    group: 'Contenidos',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'tipo', 'oficina', 'estado', 'fecha'],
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
      const publico: Where = { estado: { equals: 'publicado' } }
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
            throw prohibido('No se puede cambiar la oficina de origen de una galería.')
          }
        }
        if (!data.estado) data.estado = 'borrador'
        return data
      },
    ],
    afterChange: [
      auditarCambios({
        entidad: 'galerias',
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
      name: 'tipo',
      type: 'select',
      defaultValue: 'fotos',
      label: 'Tipo',
      options: [
        { label: 'Fotos', value: 'fotos' },
        { label: 'Videos', value: 'videos' },
        { label: 'Documentos', value: 'documentos' },
      ],
    },
    {
      name: 'items',
      type: 'array',
      label: 'Elementos',
      fields: [
        {
          name: 'media',
          type: 'relationship',
          relationTo: 'media',
          required: true,
          label: 'Archivo',
        },
        {
          name: 'orden',
          type: 'number',
          defaultValue: 0,
          label: 'Orden',
        },
        {
          name: 'esPortada',
          type: 'checkbox',
          defaultValue: false,
          label: 'Es portada',
        },
      ],
    },
    {
      name: 'portada',
      type: 'relationship',
      relationTo: 'media',
      label: 'Portada',
    },
    {
      name: 'fecha',
      type: 'date',
      label: 'Fecha',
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
      name: 'estado',
      type: 'select',
      defaultValue: 'borrador',
      label: 'Estado',
      options: [
        { label: 'Borrador', value: 'borrador' },
        { label: 'Publicado', value: 'publicado' },
        { label: 'Retirado', value: 'retirado' },
      ],
    },
    {
      name: 'relacionadas',
      type: 'relationship',
      relationTo: ['events', 'event-updates', 'news'],
      hasMany: true,
      label: 'Contenidos relacionados',
    },
  ],
}