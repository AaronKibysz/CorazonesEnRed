import type { CollectionConfig, Where } from 'payload'

import { actorDe, esRegional, relacionId } from '../access/actor'
import { auditarCambios } from '../hooks/auditoria'

export const Notifications: CollectionConfig = {
  slug: 'notifications',
  labels: {
    singular: 'Notificación',
    plural: 'Notificaciones',
  },
  admin: {
    group: 'Directorio',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'usuario', 'tipo', 'leida', 'createdAt'],
  },
  access: {
    create: ({ req }) => {
      // Las notificaciones se crean por el sistema (servicios internos).
      const actor = actorDe(req)
      if (!actor) return false
      return actor.rol === 'admin_regional' || actor.rol === 'admin_oficina'
    },
    read: ({ req }) => {
      if (esRegional(req)) return true
      const actor = actorDe(req)
      if (!actor) return false
      return { usuario: { equals: actor.id } } as Where
    },
    update: ({ req }) => {
      if (esRegional(req)) return true
      const actor = actorDe(req)
      if (!actor) return false
      return { usuario: { equals: actor.id } } as Where
    },
    delete: () => false,
  },
  hooks: {
    afterChange: [
      auditarCambios({
        entidad: 'notificaciones',
        oficinaDe: () => null,
      }),
    ],
  },
  fields: [
    {
      name: 'usuario',
      type: 'relationship',
      relationTo: 'users',
      required: true,
      label: 'Usuario',
    },
    {
      name: 'tipo',
      type: 'select',
      required: true,
      defaultValue: 'info',
      label: 'Tipo',
      options: [
        { label: 'Información', value: 'info' },
        { label: 'Invitación', value: 'invitacion' },
        { label: 'Aprobación', value: 'aprobacion' },
        { label: 'Recordatorio', value: 'recordatorio' },
        { label: 'Sistema', value: 'sistema' },
      ],
    },
    {
      name: 'titulo',
      type: 'text',
      required: true,
      label: 'Título',
    },
    {
      name: 'mensaje',
      type: 'textarea',
      label: 'Mensaje',
    },
    {
      name: 'enlace',
      type: 'text',
      label: 'Enlace interno',
    },
    {
      name: 'leida',
      type: 'checkbox',
      defaultValue: false,
      label: 'Leída',
    },
    {
      name: 'leidaEn',
      type: 'date',
      label: 'Leída en',
    },
    {
      name: 'clave',
      type: 'text',
      label: 'Clave de deduplicación',
      index: true,
    },
  ],
}