import type { CollectionConfig } from 'payload'

import { esRegional } from '../access/actor'
import { auditarCambios } from '../hooks/auditoria'

export const EventCategories: CollectionConfig = {
  slug: 'event-categories',
  labels: {
    singular: 'Categoría de evento',
    plural: 'Categorías de eventos',
  },
  admin: {
    group: 'Campañas',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'activa', 'orden'],
  },
  access: {
    create: ({ req }) => esRegional(req),
    read: ({ req }) => {
      if (esRegional(req)) return true
      return { activa: { equals: true } }
    },
    update: ({ req }) => esRegional(req),
    delete: () => false,
  },
  hooks: {
    afterChange: [
      auditarCambios({
        entidad: 'categorias-evento',
        oficinaDe: () => null,
      }),
    ],
  },
  fields: [
    {
      name: 'nombre',
      type: 'text',
      required: true,
      unique: true,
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
      name: 'descripcion',
      type: 'textarea',
      label: 'Descripción',
    },
    {
      name: 'activa',
      type: 'checkbox',
      defaultValue: true,
      label: 'Activa',
    },
    {
      name: 'orden',
      type: 'number',
      defaultValue: 0,
      label: 'Orden de visualización',
    },
  ],
}