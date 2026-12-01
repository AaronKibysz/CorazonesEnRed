import type { CollectionConfig, Where } from 'payload'

import { actorDe, esAdminOficina, esRegional } from '../access/actor'
import { auditarCambios } from '../hooks/auditoria'

export const Oficinas: CollectionConfig = {
  slug: 'oficinas',
  labels: {
    singular: 'Oficina',
    plural: 'Oficinas',
  },
  admin: {
    group: 'Directorio',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'ciudad', 'activa'],
  },
  access: {
    create: ({ req }) => esRegional(req),
    read: ({ req }) => {
      if (esRegional(req)) return true
      const actor = actorDe(req)
      const condiciones: Where[] = [{ activa: { equals: true } }]
      if (actor?.oficinaId) condiciones.push({ id: { equals: actor.oficinaId } })
      return { or: condiciones }
    },
    update: ({ req }) => {
      if (esRegional(req)) return true
      const actor = actorDe(req)
      if (actor?.rol === 'admin_oficina' && actor.oficinaId) {
        return { id: { equals: actor.oficinaId } }
      }
      return false
    },
    delete: () => false,
  },
  hooks: {
    afterChange: [
      auditarCambios({
        entidad: 'oficinas',
        oficinaDe: (doc) => (typeof doc.id === 'number' ? doc.id : null),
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
      label: 'Identificador interno (slug)',
    },
    {
      name: 'direccion',
      type: 'text',
      label: 'Dirección',
    },
    {
      name: 'ciudad',
      type: 'text',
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
      name: 'telefono',
      type: 'text',
      label: 'Teléfono',
    },
    {
      name: 'emailInstitucional',
      type: 'email',
      label: 'Correo institucional',
    },
    {
      name: 'activa',
      type: 'checkbox',
      defaultValue: true,
      label: 'Oficina activa',
      admin: {
        description: 'Desactivar una oficina no elimina su historial.',
      },
      access: {
        create: ({ req }) => esRegional(req),
        update: ({ req }) => esRegional(req),
      },
    },
    {
      name: 'politicaPublicacion',
      type: 'select',
      defaultValue: 'aprobacion',
      label: 'Política de publicación de empleados',
      options: [
        { label: 'Publicación directa', value: 'directa' },
        { label: 'Con aprobación del administrador', value: 'aprobacion' },
      ],
      access: {
        update: ({ req }) => esRegional(req) || esAdminOficina(req),
      },
    },
  ],
}
