import type { CollectionConfig } from 'payload'

import { actorDe, esRegional, relacionId } from '../access/actor'
import { auditarCambios } from '../hooks/auditoria'
import { endpointAceptarInvitacion, endpointCrearInvitacion } from '../modules/invitaciones/endpoints'

export const Invitations: CollectionConfig = {
  slug: 'invitations',
  labels: {
    singular: 'Invitación',
    plural: 'Invitaciones',
  },
  admin: {
    group: 'Directorio',
    useAsTitle: 'email',
    defaultColumns: ['email', 'oficina', 'rol', 'estado', 'vencimiento'],
  },
  access: {
    // Las invitaciones se crean solo por el endpoint /crear, que aplica las reglas por oficina.
    create: () => false,
    read: ({ req }) => {
      if (esRegional(req)) return true
      const actor = actorDe(req)
      if (actor?.rol === 'admin_oficina' && actor.oficinaId !== null) {
        return { oficina: { equals: actor.oficinaId } }
      }
      return false
    },
    update: ({ req }) => esRegional(req),
    delete: () => false,
  },
  endpoints: [
    {
      path: '/crear',
      method: 'post',
      handler: endpointCrearInvitacion,
    },
    {
      path: '/aceptar',
      method: 'post',
      handler: endpointAceptarInvitacion,
    },
  ],
  hooks: {
    afterChange: [
      auditarCambios({
        entidad: 'invitaciones',
        oficinaDe: (doc) => relacionId(doc.oficina),
      }),
    ],
  },
  fields: [
    {
      name: 'email',
      type: 'email',
      required: true,
      label: 'Correo del invitado',
    },
    {
      name: 'oficina',
      type: 'relationship',
      relationTo: 'oficinas',
      required: true,
      label: 'Oficina',
    },
    {
      name: 'rol',
      type: 'select',
      required: true,
      defaultValue: 'empleado',
      label: 'Rol que se asignará',
      options: [
        { label: 'Empleado editor', value: 'empleado' },
        { label: 'Administrador de oficina', value: 'admin_oficina' },
      ],
    },
    {
      name: 'estado',
      type: 'select',
      required: true,
      defaultValue: 'pendiente',
      label: 'Estado',
      options: [
        { label: 'Pendiente', value: 'pendiente' },
        { label: 'Aceptada', value: 'aceptada' },
        { label: 'Vencida', value: 'vencida' },
        { label: 'Revocada', value: 'revocada' },
      ],
    },
    {
      name: 'vencimiento',
      type: 'date',
      required: true,
      label: 'Vence el',
    },
    {
      name: 'invitadaPor',
      type: 'relationship',
      relationTo: 'users',
      label: 'Invitada por',
      admin: { readOnly: true },
    },
    {
      name: 'usadaEn',
      type: 'date',
      label: 'Usada el',
      admin: { readOnly: true },
    },
    {
      name: 'tokenHash',
      type: 'text',
      label: 'Hash del token',
      admin: { hidden: true },
      access: {
        read: () => false,
        update: () => false,
      },
    },
  ],
}
