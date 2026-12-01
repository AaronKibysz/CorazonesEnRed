import type { CustomComponent, PayloadServerComponentProps } from 'payload'
import Link from 'next/link'
import { Fragment } from 'react'

type Props = PayloadServerComponentProps<CustomComponent>

/**
 * Panel de bienvenida del CMS: accesos rápidos según el rol autenticado.
 *
 * Es solo atajos de navegación: la autorización real sigue residiendo en el
 * backend (access control de Payload). Los enlaces se filtran con `permissions`,
 * que Payload deriva del usuario autenticado en el servidor.
 */
export const PanelInicio = ({ permissions, user }: Props) => {
  const puedeLeer = (slug: string): boolean =>
    Boolean(permissions?.collections?.[slug]?.read)

  const accesos: { titulo: string; descripcion: string; href: string; slug: string }[] = [
    {
      titulo: 'Eventos',
      descripcion: 'Campañas, hitos y participaciones.',
      href: '/admin/collections/events',
      slug: 'events',
    },
    {
      titulo: 'Novedades',
      descripcion: 'Avances de las campañas en curso.',
      href: '/admin/collections/event-updates',
      slug: 'event-updates',
    },
    {
      titulo: 'Noticias',
      descripcion: 'Comunicados institucionales.',
      href: '/admin/collections/news',
      slug: 'news',
    },
    {
      titulo: 'Galerías',
      descripcion: 'Fotografías y videos publicados.',
      href: '/admin/collections/galleries',
      slug: 'galleries',
    },
    {
      titulo: 'Oficinas',
      descripcion: 'Directorio de la red.',
      href: '/admin/collections/oficinas',
      slug: 'oficinas',
    },
    {
      titulo: 'Puntos de recepción',
      descripcion: 'Dónde se reciben donaciones.',
      href: '/admin/collections/reception-points',
      slug: 'reception-points',
    },
    {
      titulo: 'Usuarios',
      descripcion: 'Cuentas y roles de la red.',
      href: '/admin/collections/users',
      slug: 'users',
    },
    {
      titulo: 'Registro de auditoría',
      descripcion: 'Acciones administrativas registradas.',
      href: '/admin/collections/audit-logs',
      slug: 'audit-logs',
    },
  ]

  const visibles = accesos.filter((acceso) => puedeLeer(acceso.slug))
  const nombre = user?.nombre ?? user?.email

  const saludo = (() => {
    const hora = new Date().getHours()
    if (hora < 13) return 'Buenos días'
    if (hora < 20) return 'Buenas tardes'
    return 'Buenas noches'
  })()

  const rolEtiqueta =
    user?.rol === 'admin_regional'
      ? 'Administrador general regional'
      : user?.rol === 'admin_oficina'
        ? 'Administrador de oficina'
        : user?.rol === 'empleado'
          ? 'Empleado editor'
          : null

  return (
    <section aria-labelledby="titulo-panel-inicio" style={{ marginBottom: 'var(--base)' }}>
      <p
        style={{
          fontSize: '13px',
          color: 'var(--theme-elevation-500)',
          margin: '0 0 4px',
        }}
      >
        {saludo}
      </p>
      <h2
        id="titulo-panel-inicio"
        style={{
          fontFamily: "'Plus Jakarta Sans', var(--font-body)",
          fontSize: '26px',
          fontWeight: 700,
          letterSpacing: '-0.02em',
          margin: '0 0 6px',
          color: 'var(--theme-text)',
        }}
      >
        {nombre ?? 'Panel de administración'}
      </h2>
      <p style={{ margin: '0 0 var(--base)', color: 'var(--theme-elevation-500)' }}>
        Corazones en RED — RED RE/MAX Mendoza Solidaria
        {rolEtiqueta ? ` · ${rolEtiqueta}` : ''}
      </p>

      {visibles.length > 0 ? (
        <Fragment>
          <h3
            style={{
              fontSize: '12px',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: 'var(--theme-elevation-500)',
              margin: '0 0 10px',
            }}
          >
            Accesos rápidos
          </h3>
          <ul
            style={{
              listStyle: 'none',
              margin: 0,
              padding: 0,
              display: 'grid',
              gap: '10px',
              gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
            }}
          >
            {visibles.map((acceso) => (
              <li key={acceso.slug}>
                <Link
                  href={acceso.href}
                  style={{
                    display: 'block',
                    height: '100%',
                    padding: '14px 16px',
                    borderRadius: '8px',
                    border: '1px solid var(--theme-border-color)',
                    background: 'var(--theme-elevation-0)',
                    textDecoration: 'none',
                    color: 'inherit',
                    transition: 'border-color 150ms ease, box-shadow 150ms ease',
                  }}
                >
                  <span
                    style={{
                      display: 'block',
                      fontFamily: "'Plus Jakarta Sans', var(--font-body)",
                      fontWeight: 600,
                      fontSize: '14px',
                      color: 'var(--theme-text)',
                      marginBottom: '3px',
                    }}
                  >
                    {acceso.titulo}
                  </span>
                  <span style={{ display: 'block', fontSize: '13px', color: 'var(--theme-elevation-500)' }}>
                    {acceso.descripcion}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Fragment>
      ) : null}
    </section>
  )
}
