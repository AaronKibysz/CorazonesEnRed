import type { CollectionConfig, Where } from 'payload'

import { actorDe, esRegional, relacionId } from '../access/actor'
import { auditarCambios } from '../hooks/auditoria'
import { prohibido } from '../lib/errores'

export const Locations: CollectionConfig = {
  slug: 'locations',
  labels: {
    singular: 'Ubicación',
    plural: 'Ubicaciones',
  },
  admin: {
    group: 'Ubicaciones',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'tipo', 'ciudad', 'activa'],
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
      const publico: Where = { activa: { equals: true } }
      if (!actor) return publico
      return { or: [publico, { oficina: { equals: actor.oficinaId } }] } // oficina field may not exist; adjust below
    },
    update: ({ req }) => {
      if (esRegional(req)) return true
      const actor = actorDe(req)
      if (!actor?.oficinaId || actor.rol !== 'admin_oficina') return false
      return { oficina: { equals: actor.oficinaId } }
    },
    delete: () => false,
  },
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        const actor = actorDe(req)
        if (operation === 'create' && actor && actor.rol !== 'admin_regional' && !data.oficina) {
          data.oficina = actor.oficinaId
        }
        if (actor && actor.rol !== 'admin_regional' && data.oficina !== undefined) {
          if (relacionId(data.oficina) !== actor.oficinaId) {
            throw prohibido('No se puede asignar la ubicación a otra oficina.')
          }
        }
        if (!data.activa && data.activa !== false) data.activa = true
        if (data.activa === undefined) data.activa = true
        return data
      },
    ],
    afterChange: [
      auditarCambios({
        entidad: 'ubicaciones',
        oficinaDe: (doc) => relacionId(doc.oficina),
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
      name: 'tipo',
      type: 'select',
      required: true,
      defaultValue: 'otro',
      label: 'Tipo',
      options: [
        { label: 'Oficina', value: 'oficina' },
        { label: 'Punto de recepción', value: 'punto_recepcion' },
        { label: 'Merendero', value: 'merendero' },
        { label: 'Institución', value: 'institucion' },
        { label: 'Lugar de realización', value: 'lugar_realizacion' },
        { label: 'Lugar de entrega', value: 'lugar_entrega' },
        { label: 'Barrio', value: 'barrio' },
        { label: 'Organización', value: 'organizacion' },
        { label: 'Otro', value: 'otro' },
      ],
    },
    {
      name: 'direccion',
      type: 'text',
      label: 'Dirección',
    },
    {
      name: 'ciudad',
      type: 'text',
      defaultValue: 'Mendoza',
      label: 'Ciudad',
    },
    {
      name: 'provincia',
      type: 'text',
      defaultValue: 'Mendoza',
      label: 'Provincia',
    },
    {
      name: 'pais',
      type: 'text',
      defaultValue: 'Argentina',
      label: 'País',
    },
    {
      name: 'coordenadas',
      type: 'group',
      label: 'Coordenadas',
      fields: [
        { name: 'latitud', type: 'number', label: 'Latitud' },
        { name: 'longitud', type: 'number', label: 'Longitud' },
      ],
    },
    {
      name: 'geocodificacionOrigen',
      type: 'select',
      defaultValue: 'manual',
      label: 'Origen de geocodificación',
      options: [
        { label: 'Manual', value: 'manual' },
        { label: 'Nominatim', value: 'nominatim' },
      ],
    },
    {
      name: 'descripcion',
      type: 'textarea',
      label: 'Descripción',
    },
    {
      name: 'contacto',
      type: 'text',
      label: 'Contacto',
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
      name: 'fotografias',
      type: 'relationship',
      relationTo: 'media',
      hasMany: true,
      label: 'Fotografías',
    },
    {
      name: 'activa',
      type: 'checkbox',
      defaultValue: true,
      label: 'Activa',
    },
    {
      name: 'oficina',
      type: 'relationship',
      relationTo: 'oficinas',
      label: 'Oficina de origen',
      admin: { readOnly: true },
      access: {
        create: ({ req }) => esRegional(req),
        update: ({ req }) => esRegional(req),
      },
    },
  ],
}