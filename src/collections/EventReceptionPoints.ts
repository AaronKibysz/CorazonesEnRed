import { ValidationError, type CollectionConfig, type Where } from 'payload'

import { actorDe, esRegional, relacionId } from '../access/actor'
import { auditarCambios } from '../hooks/auditoria'
import { prohibido } from '../lib/errores'

export const EventReceptionPoints: CollectionConfig = {
  slug: 'event-reception-points',
  labels: {
    singular: 'Punto de recepción de evento',
    plural: 'Puntos de recepción de evento',
  },
  admin: {
    group: 'Campañas',
    useAsTitle: 'estadoRecepcion',
    defaultColumns: ['evento', 'puntoRecepcion', 'estadoRecepcion'],
  },
  indexes: [
    { fields: ['evento', 'puntoRecepcion'], unique: true },
  ],
  access: {
    create: ({ req }) => {
      const actor = actorDe(req)
      if (!actor) return false
      return actor.rol === 'admin_regional' || actor.rol === 'admin_oficina'
    },
    read: ({ req }) => {
      if (esRegional(req)) return true
      const actor = actorDe(req)
      if (!actor?.oficinaId) return false
      // responsable del evento o dueño del punto
      return {
        or: [
          { oficinaResponsableEvento: { equals: actor.oficinaId } },
          { oficinaPunto: { equals: actor.oficinaId } },
        ],
      } as Where
    },
    update: ({ req }) => {
      if (esRegional(req)) return true
      const actor = actorDe(req)
      if (!actor?.oficinaId || actor.rol !== 'admin_oficina') return false
      return {
        or: [
          { oficinaResponsableEvento: { equals: actor.oficinaId } },
          { oficinaPunto: { equals: actor.oficinaId } },
        ],
      } as Where
    },
    delete: () => false,
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, req, originalDoc }) => {
        const actor = actorDe(req)
        const eventoId = relacionId(data.evento ?? originalDoc?.evento)
        let evento: Record<string, unknown> | null = null
        if (eventoId) {
          try {
            evento = (await req.payload.findByID({ collection: 'events', id: eventoId, depth: 0, overrideAccess: true })) as unknown as Record<string, unknown>
          } catch { evento = null }
        }
        const oficinaResponsableEvento = relacionId(evento?.oficinaResponsable)
        data.oficinaResponsableEvento = oficinaResponsableEvento

        const puntoId = relacionId(data.puntoRecepcion ?? originalDoc?.puntoRecepcion)
        let punto: Record<string, unknown> | null = null
        if (puntoId) {
          try {
            punto = (await req.payload.findByID({ collection: 'reception-points', id: puntoId, depth: 0, overrideAccess: true })) as unknown as Record<string, unknown>
          } catch { punto = null }
        }
        const oficinaPunto = relacionId(punto?.oficinaAsociada)
        data.oficinaPunto = oficinaPunto

        if (operation === 'create') {
          if (actor && actor.rol !== 'admin_regional' && actor.oficinaId !== oficinaResponsableEvento && actor.oficinaId !== oficinaPunto) {
            throw prohibido('Solo la oficina responsable del evento o la dueña del punto puede vincularlo.')
          }
          if (!data.estadoRecepcion) data.estadoRecepcion = 'programado'
        }
        return data
      },
    ],
    afterChange: [
      auditarCambios({
        entidad: 'puntos-recepcion-evento',
        oficinaDe: (doc) => relacionId(doc.oficinaResponsableEvento) ?? relacionId(doc.oficinaPunto),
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
      name: 'puntoRecepcion',
      type: 'relationship',
      relationTo: 'reception-points',
      required: true,
      label: 'Punto de recepción',
    },
    {
      name: 'oficinaResponsableEvento',
      type: 'relationship',
      relationTo: 'oficinas',
      label: 'Oficina responsable del evento',
      admin: { readOnly: true },
    },
    {
      name: 'oficinaPunto',
      type: 'relationship',
      relationTo: 'oficinas',
      label: 'Oficina del punto',
      admin: { readOnly: true },
    },
    {
      name: 'donacionesAceptadas',
      type: 'relationship',
      relationTo: 'donation-types',
      hasMany: true,
      label: 'Donaciones aceptadas',
    },
    {
      name: 'fechaInicio',
      type: 'date',
      label: 'Inicio',
    },
    {
      name: 'fechaFin',
      type: 'date',
      label: 'Fin',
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
      name: 'instrucciones',
      type: 'richText',
      label: 'Instrucciones',
    },
    {
      name: 'estadoRecepcion',
      type: 'select',
      defaultValue: 'programado',
      label: 'Estado de recepción',
      options: [
        { label: 'Programado', value: 'programado' },
        { label: 'Activo', value: 'activo' },
        { label: 'Pausado', value: 'pausado' },
        { label: 'Finalizado', value: 'finalizado' },
      ],
    },
  ],
}