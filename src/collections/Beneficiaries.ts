import type { CollectionConfig } from 'payload'

import { actorDe, esRegional } from '../access/actor'
import { auditarCambios } from '../hooks/auditoria'

export const Beneficiaries: CollectionConfig = {
  slug: 'beneficiaries',
  labels: {
    singular: 'Beneficiario',
    plural: 'Beneficiarios',
  },
  admin: {
    group: 'Datos',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'tipo', 'publicable', 'contienePersonasMenores'],
  },
  access: {
    create: ({ req }) => {
      const actor = actorDe(req)
      if (!actor) return false
      return actor.rol === 'admin_regional' || actor.rol === 'admin_oficina'
    },
    read: () => true,
    update: ({ req }) => {
      const actor = actorDe(req)
      if (!actor) return false
      return actor.rol === 'admin_regional' || actor.rol === 'admin_oficina'
    },
    delete: () => false,
  },
  hooks: {
    afterChange: [
      auditarCambios({
        entidad: 'beneficiarios',
        oficinaDe: () => null,
      }),
    ],
  },
  fields: [
    {
      name: 'nombre',
      type: 'text',
      required: true,
      label: 'Nombre o denominación',
    },
    {
      name: 'tipo',
      type: 'select',
      required: true,
      defaultValue: 'organizacion',
      label: 'Tipo',
      options: [
        { label: 'Persona', value: 'persona' },
        { label: 'Organización', value: 'organizacion' },
        { label: 'Institución', value: 'institucion' },
        { label: 'Merendero', value: 'merendero' },
        { label: 'Barrio', value: 'barrio' },
        { label: 'Comunidad', value: 'comunidad' },
        { label: 'Otro', value: 'otro' },
      ],
    },
    {
      name: 'descripcionPublica',
      type: 'textarea',
      label: 'Descripción pública',
    },
    {
      name: 'informacionInterna',
      type: 'textarea',
      label: 'Información interna (no pública)',
      access: {
        read: ({ req }) => {
          const actor = actorDe(req)
          if (!actor) return false
          return actor.rol === 'admin_regional' || actor.rol === 'admin_oficina'
        },
        update: ({ req }) => {
          const actor = actorDe(req)
          if (!actor) return false
          return actor.rol === 'admin_regional' || actor.rol === 'admin_oficina'
        },
      },
    },
    {
      name: 'ubicacion',
      type: 'relationship',
      relationTo: 'locations',
      label: 'Ubicación',
    },
    {
      name: 'contienePersonasMenores',
      type: 'checkbox',
      defaultValue: false,
      label: 'Contiene personas menores',
      admin: {
        description: 'Si es verdadero, no publicar imágenes identificables sin autorización registrada.',
      },
    },
    {
      name: 'publicable',
      type: 'checkbox',
      defaultValue: true,
      label: 'Publicable en el portal',
    },
    {
      name: 'activo',
      type: 'checkbox',
      defaultValue: true,
      label: 'Activo',
      access: {
        update: ({ req }) => esRegional(req),
      },
    },
  ],
}