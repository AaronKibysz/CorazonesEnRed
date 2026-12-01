import { postgresAdapter } from '@payloadcms/db-postgres'
import { resendAdapter } from '@payloadcms/email-resend'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { AuditLogs } from './collections/AuditLogs'
import { Beneficiaries } from './collections/Beneficiaries'
import { DonationTypes } from './collections/DonationTypes'
import { EventBeneficiaries } from './collections/EventBeneficiaries'
import { EventCategories } from './collections/EventCategories'
import { EventReceptionPoints } from './collections/EventReceptionPoints'
import { EventParticipations } from './collections/EventParticipations'
import { EventUpdates } from './collections/EventUpdates'
import { Events } from './collections/Events'
import { Galleries } from './collections/Galleries'
import { Invitations } from './collections/Invitations'
import { Locations } from './collections/Locations'
import { ReceptionPoints } from './collections/ReceptionPoints'
import { Media } from './collections/Media'
import { News } from './collections/News'
import { Notifications } from './collections/Notifications'
import { Oficinas } from './collections/Oficinas'
import { Users } from './collections/Users'
import { SiteSettings } from './globals/SiteSettings'
import { leerEntorno } from './lib/env'

// Rutas relativas a la raíz del proyecto (cwd): el código también se empaqueta para
// herramientas de desarrollo, donde import.meta.url deja de apuntar a src/.
const dirSrc = path.resolve(process.cwd(), 'src')

const entorno = leerEntorno()

export default buildConfig({
  admin: {
    user: Users.slug,
    // Panel de inicio con accesos rápidos filtrados por permisos del rol.
    components: {
      beforeDashboard: ['./components/admin/PanelInicio.tsx#PanelInicio'],
    },
    importMap: {
      baseDir: dirSrc,
    },
    meta: {
      titleSuffix: ' · Corazones en RED',
    },
  },
  globals: [SiteSettings],
  collections: [
    Oficinas,
    Users,
    Invitations,
    AuditLogs,
    Media,
    Locations,
    ReceptionPoints,
    EventCategories,
    DonationTypes,
    Beneficiaries,
    Events,
    EventParticipations,
    EventBeneficiaries,
    EventReceptionPoints,
    EventUpdates,
    News,
    Galleries,
    Notifications,
  ],
  editor: lexicalEditor(),
  secret: entorno.PAYLOAD_SECRET,
  serverURL: entorno.NEXT_PUBLIC_SITE_URL,
  email: entorno.RESEND_API_KEY
    ? resendAdapter({
        apiKey: entorno.RESEND_API_KEY,
        defaultFromAddress: entorno.EMAIL_FROM,
        defaultFromName: 'RED RE/MAX Mendoza Solidaria',
      })
    : undefined,
  db: postgresAdapter({
    pool: {
      connectionString: entorno.DATABASE_URL,
    },
    migrationDir: path.resolve(dirSrc, 'migrations'),
    push: false,
  }),
  sharp,
  typescript: {
    outputFile: path.resolve(dirSrc, 'payload-types.ts'),
  },
  plugins: [],
})
