import type { GlobalConfig } from 'payload'

import { esRegional } from '../access/actor'
import { auditarCambios } from '../hooks/auditoria'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Configuración del sitio',
  admin: {
    group: 'Administración',
  },
  access: {
    read: () => true,
    update: ({ req }) => esRegional(req),
  },
  fields: [
    {
      name: 'hero',
      type: 'group',
      label: 'Hero de inicio',
      fields: [
        { name: 'titulo', type: 'text', label: 'Título', defaultValue: 'Corazones en RED' },
        { name: 'subtitulo', type: 'textarea', label: 'Subtítulo', defaultValue: 'Iniciativas solidarias de RED RE/MAX Mendoza Solidaria.' },
        { name: 'imagen', type: 'upload', relationTo: 'media', label: 'Imagen' },
        { name: 'textoBoton', type: 'text', label: 'Texto del botón', defaultValue: 'Ver eventos' },
        { name: 'enlaceBoton', type: 'text', label: 'Enlace del botón', defaultValue: '/eventos' },
      ],
    },
    {
      name: 'mensajeCierre',
      type: 'textarea',
      label: 'Mensaje de cierre',
    },
    {
      name: 'sobreNosotros',
      type: 'group',
      label: 'Sobre nosotros',
      fields: [
        { name: 'titulo', type: 'text', label: 'Título', defaultValue: 'Sobre nosotros' },
        { name: 'resumen', type: 'textarea', label: 'Resumen' },
        { name: 'imagen', type: 'upload', relationTo: 'media', label: 'Imagen' },
        { name: 'contenido', type: 'richText', label: 'Contenido' },
      ],
    },
    {
      name: 'redes',
      type: 'array',
      label: 'Redes sociales',
      fields: [
        { name: 'nombre', type: 'text', required: true, label: 'Nombre' },
        { name: 'url', type: 'text', required: true, label: 'URL' },
      ],
    },
    {
      name: 'contacto',
      type: 'group',
      label: 'Contacto',
      fields: [
        { name: 'email', type: 'email', label: 'Correo' },
        { name: 'telefono', type: 'text', label: 'Teléfono' },
      ],
    },
    {
      name: 'pie',
      type: 'group',
      label: 'Pie de página',
      fields: [
        {
          name: 'descripcionInstitucional',
          type: 'textarea',
          label: 'Descripción institucional',
          defaultValue:
            'RED RE/MAX Mendoza Solidaria une a oficinas y personas para sostener iniciativas solidarias en la provincia de Mendoza.',
        },
        { name: 'enlaceLegal', type: 'text', label: 'Enlace de información legal (URL)' },
        { name: 'textoLegal', type: 'text', label: 'Texto legal', defaultValue: 'Todos los derechos reservados.' },
      ],
    },
  ],
}