import path from 'path'

import type { CollectionConfig, Where } from 'payload'

import { actorDe, esRegional, relacionId } from '../access/actor'
import { auditarCambios } from '../hooks/auditoria'

const dirMedia = path.resolve(process.cwd(), 'media')

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: 'Archivo multimedia',
    plural: 'Archivos multimedia',
  },
  admin: {
    group: 'Contenidos',
    useAsTitle: 'filename',
    defaultColumns: ['filename', 'tipo', 'visibilidad', 'oficina', 'createdAt'],
  },
  upload: {
    staticDir: dirMedia,
    mimeTypes: ['image/*', 'video/*', 'application/pdf'],
    imageSizes: [
      { name: 'miniatura', width: 320, height: 320, position: 'centre' },
      { name: 'mediana', width: 800, height: 800, position: 'centre' },
    ],
    adminThumbnail: 'miniatura',
  },
  access: {
    create: ({ req }) => {
      const actor = actorDe(req)
      if (!actor) return false
      return actor.rol === 'admin_regional' || actor.rol === 'admin_oficina' || actor.rol === 'empleado'
    },
    read: ({ req }) => {
      if (esRegional(req)) return true
      const actor = actorDe(req)
      const publico: Where = { visibilidad: { equals: 'publico' } }
      if (!actor || !actor.oficinaId) return publico
      return {
        or: [publico, { and: [{ visibilidad: { equals: 'privado' } }, { oficina: { equals: actor.oficinaId } }] }],
      }
    },
    update: ({ req, id }) => {
      if (esRegional(req)) return true
      const actor = actorDe(req)
      if (!actor?.oficinaId || (actor.rol !== 'admin_oficina' && actor.rol !== 'empleado')) return false
      if (id != null) {
        return (async () => {
          try {
            const archivo = (await req.payload.findByID({
              collection: 'media',
              id,
              depth: 0,
              overrideAccess: true,
            })) as unknown as Record<string, unknown>
            const oficina = relacionId(archivo?.oficina)
            if (actor.rol === 'admin_oficina') return oficina === actor.oficinaId
            // empleado solo puede editar sus propios archivos
            return relacionId(archivo?.creadoPor) === actor.id
          } catch {
            return false
          }
        })()
      }
      return { oficina: { equals: actor.oficinaId } }
    },
    delete: () => false,
  },
  hooks: {
    beforeChange: [
      ({ data, operation, req }) => {
        const actor = actorDe(req)
        if (operation === 'create' && actor) {
          data.creadoPor = actor.id
          if (actor.rol !== 'admin_regional' && !data.oficina) {
            data.oficina = actor.oficinaId
          }
        }
        if (!data.visibilidad) data.visibilidad = 'publico'
        if (!data.estado) data.estado = 'activo'
        if (!data.tipo) data.tipo = 'imagen'
        return data
      },
    ],
    afterChange: [
      auditarCambios({
        entidad: 'media',
        oficinaDe: (doc) => relacionId(doc.oficina),
      }),
    ],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Texto alternativo',
      admin: { description: 'Obligatorio para imágenes publicadas.' },
    },
    {
      name: 'descripcion',
      type: 'textarea',
      label: 'Descripción',
    },
    {
      name: 'tipo',
      type: 'select',
      defaultValue: 'imagen',
      label: 'Tipo',
      options: [
        { label: 'Imagen', value: 'imagen' },
        { label: 'Video', value: 'video' },
        { label: 'Documento', value: 'documento' },
      ],
    },
    {
      name: 'visibilidad',
      type: 'select',
      defaultValue: 'publico',
      label: 'Visibilidad',
      options: [
        { label: 'Público', value: 'publico' },
        { label: 'Privado', value: 'privado' },
      ],
    },
    {
      name: 'estado',
      type: 'select',
      defaultValue: 'activo',
      label: 'Estado',
      options: [
        { label: 'Activo', value: 'activo' },
        { label: 'En papelera', value: 'papelera' },
      ],
      admin: { description: 'Mover a papelera no borra el archivo si tiene referencias.' },
    },
    {
      name: 'oficina',
      type: 'relationship',
      relationTo: 'oficinas',
      label: 'Oficina de origen',
      access: {
        create: ({ req }) => esRegional(req),
        update: ({ req }) => esRegional(req),
      },
    },
    {
      name: 'creadoPor',
      type: 'relationship',
      relationTo: 'users',
      label: 'Creado por',
      admin: { readOnly: true },
    },
    {
      name: 'autorizacionImagen',
      type: 'relationship',
      relationTo: 'media',
      label: 'Autorización de imagen (privado)',
      admin: { description: 'Documento de autorización para imágenes identificables de menores.' },
    },
  ],
}