import type { MetadataRoute } from 'next'
import { getPayload } from 'payload'

import config from '@payload-config'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config })
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
  const { docs: eventos } = await payload.find({
    collection: 'events',
    where: { and: [{ estadoPublicacion: { equals: 'publicado' } }, { visibilidadPublica: { equals: true } }] },
    limit: 1000,
    depth: 0,
    overrideAccess: false,
  })
  const urls: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${base}/eventos`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${base}/novedades`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${base}/noticias`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${base}/galerias`, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${base}/oficinas`, changeFrequency: 'monthly', priority: 0.6 },
    { url: `${base}/colaborar`, changeFrequency: 'weekly', priority: 0.7 },
  ]
  for (const e of eventos) {
    urls.push({ url: `${base}/eventos/${e.slug}`, changeFrequency: 'weekly', priority: 0.8 })
  }
  return urls
}