import { Forbidden, ValidationError, type CollectionConfig } from 'payload'

import { actorDe, esRegional, esInternoActivo, relacionId } from '../access/actor'
import { condicionEdicion, condicionLectura, puedeGestionarUsuario } from '../access/usuarios'
import { auditarCambios } from '../hooks/auditoria'
import { prohibido } from '../lib/errores'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: 'Usuario',
    plural: 'Usuarios',
  },
  admin: {
    group: 'Directorio',
    useAsTitle: 'email',
    defaultColumns: ['email', 'nombre', 'rol', 'oficina', 'activo'],
  },
  auth: {
    tokenExpiration: 8 * 60 * 60,
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
  },
  access: {
    admin: ({ req }) => esInternoActivo(req),
    create: ({ req }) => esRegional(req),
    read: ({ req }) => condicionLectura(req),
    update: ({ req }) => condicionEdicion(req),
    delete: () => false,
  },
  hooks: {
    beforeLogin: [
      ({ user }) => {
        if (!user.activo) {
          throw new Forbidden()
        }
      },
    ],
    beforeChange: [
      ({ data, originalDoc, operation, req }) => {
        // Sin req.user la operación viene de un proceso del sistema (seeds, aceptación
        // de invitaciones). Las operaciones de usuarios ya pasaron access control.
        if (!req.user || esRegional(req)) {
          return data
        }

        const actor = actorDe(req)
        if (!actor || operation === 'create') {
          throw prohibido()
        }

        if (data.rol !== undefined && data.rol !== originalDoc?.rol) {
          if (actor.rol !== 'admin_oficina' || data.rol !== 'empleado') {
            throw prohibido('Solo un administrador general puede asignar ese rol.')
          }
        }

        if (
          data.oficina !== undefined &&
          relacionId(data.oficina) !== relacionId(originalDoc?.oficina)
        ) {
          throw prohibido('Solo un administrador general puede cambiar la oficina de un usuario.')
        }

        return data
      },
      ({ data, originalDoc }) => {
        const rol = data.rol ?? originalDoc?.rol
        const oficina = data.oficina ?? originalDoc?.oficina
        if (rol !== 'admin_regional' && relacionId(oficina) === null) {
          throw new ValidationError({
            collection: 'users',
            errors: [{ message: 'Todo usuario interno debe pertenecer a una oficina.', path: 'oficina' }],
          })
        }
        return data
      },
    ],
    afterChange: [
      auditarCambios({
        entidad: 'usuarios',
        oficinaDe: (doc) => relacionId(doc.oficina),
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
      name: 'apellido',
      type: 'text',
      required: true,
      label: 'Apellido',
    },
    {
      name: 'rol',
      type: 'select',
      required: true,
      defaultValue: 'empleado',
      label: 'Rol',
      options: [
        { label: 'Administrador general regional', value: 'admin_regional' },
        { label: 'Administrador de oficina', value: 'admin_oficina' },
        { label: 'Empleado editor', value: 'empleado' },
      ],
      access: {
        update: ({ req, doc }) => puedeGestionarUsuario(req, doc),
      },
    },
    {
      name: 'oficina',
      type: 'relationship',
      relationTo: 'oficinas',
      label: 'Oficina',
      access: {
        create: ({ req }) => esRegional(req),
        update: ({ req }) => esRegional(req),
      },
    },
    {
      name: 'activo',
      type: 'checkbox',
      defaultValue: true,
      label: 'Cuenta activa',
      admin: {
        description: 'Desactivar revoca el acceso y conserva el historial.',
      },
      access: {
        create: ({ req }) => esRegional(req),
        update: ({ req, doc }) => puedeGestionarUsuario(req, doc),
      },
    },
  ],
}
