import type { CollectionConfig, Where } from 'payload'

import { actorDe, esRegional, relacionId } from '../access/actor'
import { auditarCambios } from '../hooks/auditoria'
import { prohibido } from '../lib/errores'

export const ReceptionPoints: CollectionConfig = {
  slug: 'reception-points',
  labels: {
    singular: 'Punto de recepción',
    plural: 'Puntos de recepción',
  },
  admin: {
    group: 'Ubicaciones',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'tipo', 'activo'],
  },
  access: {
    create: ({ req }) => {
      const actor = actorDe(req)
      if (!actor) return false
      return actor.rol === 'admin_regional' || actor.rol === 'admin_oficina'
    },
    read: ({ req }) => {
      if (esRegional(req)) return true
      const actor = actorDe(req)
      const publico: Where = { activo: { equals: true } }
      if (!actor) return publico
      return { or: [publico, { oficinaAsociada: { equals: actor.oficinaId } }] }
    },
    update: ({ req }) => {
      if (esRegional(req)) return true
      const actor = actorDe(req)
      if (!actor?.oficinaId || actor.rol !== 'admin_oficina') return false
      return { oficinaAsociada: { equals: actor.oficinaId } }
    },
    delete: () => false,
  },
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        const actor = actorDe(req)
        if (operation === 'create' && actor && actor.rol !== 'admin_regional' && !data.oficinaAsociada) {
          data.oficinaAsociada = actor.oficinaId
        }
        if (actor && actor.rol !== 'admin_regional' && data.oficinaAsociada !== undefined) {
          if (relacionId(data.oficinaAsociada) !== actor.oficinaId) {
            throw prohibido('No se puede asignar el punto a otra oficina.')
          }
        }
        if (data.activo === undefined) data.activo = true
        return data
      },
    ],
    afterChange: [
      auditarCambios({
        entidad: 'puntos-recepcion',
        oficinaDe: (doc) => relacionId(doc.oficinaAsociada),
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
      name: 'ubicacion',
      type: 'relationship',
      relationTo: 'locations',
      required: true,
      label: 'Ubicación',
    },
    {
      name: 'tipo',
      type: 'select',
      defaultValue: 'externo',
      label: 'Tipo',
      options: [
        { label: 'Oficina', value: 'oficina' },
        { label: 'Externo', value: 'externo' },
      ],
    },
    {
      name: 'oficinaAsociada',
      type: 'relationship',
      relationTo: 'oficinas',
      label: 'Oficina asociada',
    },
    {
      name: 'responsable',
      type: 'text',
      label: 'Responsable',
    },
    {
      name: 'horarios',
      type: 'array',
      label: 'Horarios',
      fields: [
        { name: 'dia', type: 'text', label: 'Día' },
        { name: 'desde', type: 'text', label: 'Desde' },
        { name: 'hasta', type: 'text', label: 'Hasta' },
      ],
    },
    {
      name: 'contacto',
      type: 'text',
      label: 'Contacto',
    },
    {
      name: 'instrucciones',
      type: 'richText',
      label: 'Instrucciones',
    },
    {
      name: 'activo',
      type: 'checkbox',
      defaultValue: true,
      label: 'Activo',
    },
  ],
}