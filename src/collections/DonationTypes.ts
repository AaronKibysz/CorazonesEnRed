import type { CollectionConfig } from 'payload'

import { esRegional } from '../access/actor'
import { auditarCambios } from '../hooks/auditoria'

export const DonationTypes: CollectionConfig = {
  slug: 'donation-types',
  labels: {
    singular: 'Tipo de donación',
    plural: 'Tipos de donación',
  },
  admin: {
    group: 'Datos',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'activo', 'orden'],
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
        entidad: 'tipos-donacion',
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
      name: 'instrucciones',
      type: 'textarea',
      label: 'Instrucciones generales',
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