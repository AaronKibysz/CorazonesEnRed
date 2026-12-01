import { Forbidden, ValidationError, type CollectionConfig, type Where } from 'payload'

import { actorDe, esRegional, relacionId } from '../access/actor'
import { auditarCambios } from '../hooks/auditoria'
import { prohibido } from '../lib/errores'

export const EventParticipations: CollectionConfig = {
  slug: 'event-participations',
  labels: {
    singular: 'Participación en evento',
    plural: 'Participaciones en eventos',
  },
  admin: {
    group: 'Campañas',
    useAsTitle: 'estado',
    defaultColumns: ['evento', 'oficina', 'estado', 'fechaEnvio'],
  },
  indexes: [
    {
      fields: ['evento', 'oficina'],
      unique: true,
    },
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
      if (actor.rol === 'admin_oficina') {
        return {
          or: [
            { oficina: { equals: actor.oficinaId } },
            { oficinaResponsable: { equals: actor.oficinaId } },
          ],
        } as Where
      }
      return false
    },
    update: async ({ req, id }) => {
      if (esRegional(req)) return true
      const actor = actorDe(req)
      if (!actor?.oficinaId || actor.rol !== 'admin_oficina') return false
      if (id != null) {
        try {
          const participacion = (await req.payload.findByID({
            collection: 'event-participations',
            id,
            depth: 0,
            overrideAccess: true,
          })) as unknown as Record<string, unknown>
          const oficina = relacionId(participacion?.oficina)
          const responsable = relacionId(participacion?.oficinaResponsable)
          return oficina === actor.oficinaId || responsable === actor.oficinaId
        } catch {
          return false
        }
      }
      return {
        or: [
          { oficina: { equals: actor.oficinaId } },
          { oficinaResponsable: { equals: actor.oficinaId } },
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
            evento = (await req.payload.findByID({
              collection: 'events',
              id: eventoId,
              depth: 0,
              overrideAccess: true,
            })) as unknown as Record<string, unknown>
          } catch {
            evento = null
          }
        }
        const oficinaResponsableId = relacionId(evento?.oficinaResponsable)
        data.oficinaResponsable = oficinaResponsableId

        if (operation === 'create') {
          if (actor && actor.rol !== 'admin_regional' && actor.oficinaId !== oficinaResponsableId) {
            throw prohibido('Solo la oficina responsable del evento puede invitar oficinas.')
          }
          const oficinaInvitada = relacionId(data.oficina)
          if (oficinaInvitada !== null && oficinaInvitada === oficinaResponsableId) {
            throw new ValidationError({
              collection: 'event-participations',
              errors: [{ message: 'La oficina responsable no puede ser participante.', path: 'oficina' }],
            })
          }
          if (!data.estado) data.estado = 'pendiente'
          if (!data.fechaEnvio) data.fechaEnvio = new Date().toISOString()
          if (actor) data.invitadaPor = actor.id
        }

        // Validación de transiciones de estado.
        const estadoNuevo = data.estado
        const estadoAnterior = originalDoc?.estado
        if (operation === 'update' && estadoNuevo && estadoAnterior && estadoNuevo !== estadoAnterior) {
          const oficinaInvitada = relacionId(originalDoc?.oficina)
          const esInvitada = !!actor?.oficinaId && actor.oficinaId === oficinaInvitada
          const esResponsable = !!actor?.oficinaId && actor.oficinaId === oficinaResponsableId
          const esRegionalActor = actor?.rol === 'admin_regional'

          if (estadoNuevo === 'aceptada') {
            if (estadoAnterior !== 'pendiente') {
              throw prohibido('Solo se puede aceptar una invitación pendiente.')
            }
            if (!esInvitada) {
              throw prohibido('Solo la oficina invitada puede aceptar.')
            }
            if (!data.fechaRespuesta) data.fechaRespuesta = new Date().toISOString()
          } else if (estadoNuevo === 'rechazada' && esInvitada) {
            if (estadoAnterior !== 'pendiente') {
              throw prohibido('Solo se puede rechazar una invitación pendiente.')
            }
            if (!data.fechaRespuesta) data.fechaRespuesta = new Date().toISOString()
          } else if (estadoNuevo === 'rechazada' && (esResponsable || esRegionalActor)) {
            if (estadoAnterior !== 'pendiente') {
              throw prohibido('Solo se puede retirar una invitación pendiente.')
            }
            if (!data.fechaRespuesta) data.fechaRespuesta = new Date().toISOString()
          } else if (estadoNuevo === 'retirada') {
            if (estadoAnterior !== 'aceptada') {
              throw prohibido('Solo se puede retirar una participación aceptada.')
            }
            if (!esInvitada && !esRegionalActor) {
              throw prohibido('Solo la oficina participante o un administrador general puede retirarse.')
            }
            if (!data.fechaRetiro) data.fechaRetiro = new Date().toISOString()
          } else if (estadoNuevo === 'pendiente' && estadoAnterior === 'rechazada') {
            // re-invite not allowed via update; require new record
            throw prohibido('No se puede reabrir una invitación rechazada; creá una nueva.')
          } else if (estadoNuevo === 'finalizada') {
            if (estadoAnterior !== 'aceptada' && estadoAnterior !== 'retirada') {
              throw prohibido('Solo se puede finalizar una participación aceptada o retirada.')
            }
            if (!esResponsable && !esRegionalActor) {
              throw prohibido('Solo la oficina responsable o un administrador general puede finalizar.')
            }
          } else {
            throw prohibido('Transición de estado no permitida.')
          }
        }

        // Participación aceptada requiere fechaRespuesta.
        if (data.estado === 'aceptada' && !data.fechaRespuesta) {
          data.fechaRespuesta = new Date().toISOString()
        }

        return data
      },
    ],
    afterChange: [
      auditarCambios({
        entidad: 'participaciones-evento',
        oficinaDe: (doc) => relacionId(doc.oficina),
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
      name: 'oficina',
      type: 'relationship',
      relationTo: 'oficinas',
      required: true,
      label: 'Oficina invitada',
    },
    {
      name: 'oficinaResponsable',
      type: 'relationship',
      relationTo: 'oficinas',
      label: 'Oficina responsable del evento',
      admin: { readOnly: true },
    },
    {
      name: 'tipoColaboracion',
      type: 'select',
      hasMany: true,
      label: 'Tipo de colaboración',
      options: [
        { label: 'Recolección', value: 'recoleccion' },
        { label: 'Puntos de recepción', value: 'puntos_recepcion' },
        { label: 'Difusión', value: 'difusion' },
        { label: 'Actividades', value: 'actividades' },
        { label: 'Logística', value: 'logistica' },
        { label: 'Recursos', value: 'recursos' },
        { label: 'Otra', value: 'otra' },
      ],
    },
    {
      name: 'descripcionSolicitud',
      type: 'textarea',
      label: 'Descripción de la solicitud',
    },
    {
      name: 'estado',
      type: 'select',
      defaultValue: 'pendiente',
      required: true,
      label: 'Estado',
      options: [
        { label: 'Pendiente', value: 'pendiente' },
        { label: 'Aceptada', value: 'aceptada' },
        { label: 'Rechazada', value: 'rechazada' },
        { label: 'Retirada', value: 'retirada' },
        { label: 'Finalizada', value: 'finalizada' },
      ],
    },
    {
      name: 'motivoRechazo',
      type: 'textarea',
      label: 'Motivo de rechazo o retiro',
    },
    {
      name: 'invitadaPor',
      type: 'relationship',
      relationTo: 'users',
      label: 'Invitada por',
      admin: { readOnly: true },
    },
    {
      name: 'contactosResponsables',
      type: 'relationship',
      relationTo: 'users',
      hasMany: true,
      label: 'Contactos responsables',
    },
    {
      name: 'fechaEnvio',
      type: 'date',
      label: 'Fecha de envío',
    },
    {
      name: 'fechaRespuesta',
      type: 'date',
      label: 'Fecha de respuesta',
    },
    {
      name: 'fechaRetiro',
      type: 'date',
      label: 'Fecha de retiro',
    },
    {
      name: 'recordatorios',
      type: 'number',
      defaultValue: 0,
      label: 'Recordatorios enviados',
    },
  ],
}