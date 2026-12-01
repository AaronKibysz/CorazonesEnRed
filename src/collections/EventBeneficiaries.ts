import type { CollectionConfig } from 'payload'

import { actorDe, esRegional, relacionId } from '../access/actor'
import { auditarCambios } from '../hooks/auditoria'
import { prohibido } from '../lib/errores'

export const EventBeneficiaries: CollectionConfig = {
  slug: 'event-beneficiaries',
  labels: {
    singular: 'Beneficiario de evento',
    plural: 'Beneficiarios de evento',
  },
  admin: {
    group: 'Campañas',
    useAsTitle: 'beneficiario',
    defaultColumns: ['evento', 'beneficiario', 'publicable', 'alcance'],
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
    beforeChange: [
      async ({ data, operation, req, originalDoc }) => {
        const actor = actorDe(req)
        const eventoId = relacionId(data.evento ?? originalDoc?.evento)
        let oficinaResponsableId: number | null = null
        if (eventoId) {
          try {
            const evento = (await req.payload.findByID({
              collection: 'events',
              id: eventoId,
              depth: 0,
              overrideAccess: true,
            })) as unknown as Record<string, unknown>
            oficinaResponsableId = relacionId((evento as unknown as Record<string, unknown>)?.oficinaResponsable)
          } catch {
            oficinaResponsableId = null
          }
        }
        if (operation === 'create' || operation === 'update') {
          if (actor && actor.rol !== 'admin_regional' && actor.oficinaId !== oficinaResponsableId) {
            throw prohibido('Solo la oficina responsable del evento puede administrar sus beneficiarios.')
          }
        }
        return data
      },
    ],
    afterChange: [
      auditarCambios({
        entidad: 'beneficiarios-evento',
        oficinaDe: () => null,
      }),
    ],
  },
  fields: [
    {
      name: 'evento',
      type: 'relationship',
      relationTo: 'events',
      required: true,
      label: 'Evento',
    },
    {
      name: 'beneficiario',
      type: 'relationship',
      relationTo: 'beneficiaries',
      required: true,
      label: 'Beneficiario',
    },
    {
      name: 'descripcionEnEvento',
      type: 'textarea',
      label: 'Descripción en el evento',
    },
    {
      name: 'publicable',
      type: 'checkbox',
      defaultValue: true,
      label: 'Publicable',
    },
    {
      name: 'alcance',
      type: 'number',
      label: 'Alcance (cantidad confirmada)',
    },
  ],
}