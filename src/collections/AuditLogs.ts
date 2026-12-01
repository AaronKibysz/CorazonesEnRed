import type { CollectionConfig } from 'payload'

import { actorDe, esRegional } from '../access/actor'

/**
 * Registro de auditoría de solo inserción. Se escribe desde hooks con overrideAccess;
 * ningún rol puede crear, editar ni borrar entradas por la API.
 */
export const AuditLogs: CollectionConfig = {
  slug: 'audit-logs',
  labels: {
    singular: 'Registro de actividad',
    plural: 'Registros de actividad',
  },
  admin: {
    group: 'Sistema',
    useAsTitle: 'accion',
    defaultColumns: ['createdAt', 'accion', 'entidad', 'usuario', 'oficina'],
  },
  access: {
    create: () => false,
    read: ({ req }) => {
      if (esRegional(req)) return true
      const actor = actorDe(req)
      if (actor?.rol === 'admin_oficina' && actor.oficinaId !== null) {
        return { oficina: { equals: actor.oficinaId } }
      }
      return false
    },
    update: () => false,
    delete: () => false,
  },
  fields: [
    {
      name: 'usuario',
      type: 'relationship',
      relationTo: 'users',
      label: 'Usuario',
    },
    {
      name: 'oficina',
      type: 'relationship',
      relationTo: 'oficinas',
      label: 'Oficina',
    },
    {
      name: 'accion',
      type: 'text',
      required: true,
      label: 'Acción',
    },
    {
      name: 'entidad',
      type: 'text',
      required: true,
      label: 'Entidad',
    },
    {
      name: 'registroId',
      type: 'text',
      label: 'Identificador del registro',
    },
    {
      name: 'valoresAnteriores',
      type: 'json',
      label: 'Valores anteriores',
    },
    {
      name: 'valoresNuevos',
      type: 'json',
      label: 'Valores nuevos',
    },
    {
      name: 'resultado',
      type: 'select',
      required: true,
      defaultValue: 'ok',
      label: 'Resultado',
      options: [
        { label: 'Correcto', value: 'ok' },
        { label: 'Denegado', value: 'denegado' },
        { label: 'Error', value: 'error' },
      ],
    },
  ],
}
