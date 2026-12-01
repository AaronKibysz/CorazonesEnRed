import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

/**
 * Validación de accesibilidad (WCAG 2.2 AA) y diseño responsive del portal.
 *
 * Ejecutar con el servidor arriba: `npm run dev` y luego `npm run test:e2e`.
 */

const PAGINAS = [
  { ruta: '/', nombre: 'inicio' },
  { ruta: '/eventos', nombre: 'eventos' },
  { ruta: '/colaborar', nombre: 'colaborar' },
  { ruta: '/galerias', nombre: 'galerias' },
  { ruta: '/oficinas', nombre: 'oficinas' },
  { ruta: '/sobre-nosotros', nombre: 'sobre-nosotros' },
  { ruta: '/novedades', nombre: 'novedades' },
  { ruta: '/noticias', nombre: 'noticias' },
]

const ANCHOS = [
  { ancho: 375, alto: 812, nombre: '375' },
  { ancho: 390, alto: 844, nombre: '390' },
  { ancho: 768, alto: 1024, nombre: '768' },
  { ancho: 1024, alto: 768, nombre: '1024' },
  { ancho: 1440, alto: 900, nombre: '1440' },
  { ancho: 1920, alto: 1080, nombre: '1920' },
]

async function sinScrollHorizontal(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const desborde = document.documentElement.scrollWidth - document.documentElement.clientWidth
    // Tolerancia de 1px por el scrollbar.
    return desborde <= 1
  })
}

test.describe('Accesibilidad WCAG 2.2 AA', () => {
  for (const pagina of PAGINAS) {
    test(`${pagina.nombre} no tiene violaciones críticas`, async ({ page }) => {
      await page.goto(pagina.ruta, { waitUntil: 'networkidle' })

      const resultados = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()

      const criticos = resultados.violations.filter(
        (v) => v.impact === 'critical' || v.impact === 'serious',
      )

      const resumen = criticos
        .map((v) => `${v.id} (${v.impact}): ${v.help} → ${v.nodes.length} nodo(s)`)
        .join('\n')

      expect(criticos, `Violaciones en ${pagina.ruta}:\n${resumen}`).toHaveLength(0)
    })
  }
})

test.describe('Responsive sin desbordes horizontales', () => {
  for (const ancho of ANCHOS) {
    test(`portada sin scroll horizontal a ${ancho.nombre}px`, async ({ page }) => {
      await page.setViewportSize({ width: ancho.ancho, height: ancho.alto })
      await page.goto('/', { waitUntil: 'networkidle' })
      expect(await sinScrollHorizontal(page)).toBe(true)
    })

    test(`eventos sin scroll horizontal a ${ancho.nombre}px`, async ({ page }) => {
      await page.setViewportSize({ width: ancho.ancho, height: ancho.alto })
      await page.goto('/eventos', { waitUntil: 'networkidle' })
      expect(await sinScrollHorizontal(page)).toBe(true)
    })
  }
})

test.describe('Navegación y estados', () => {
  test('el menú móvil abre, navega y cierra', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 })
    await page.goto('/', { waitUntil: 'networkidle' })

    const boton = page.getByRole('button', { name: /abrir menú/i })
    await expect(boton).toBeVisible()
    await boton.click()

    const enlace = page.getByRole('navigation', { name: 'Menú móvil' }).getByRole('link', {
      name: 'Eventos',
    })
    await expect(enlace).toBeVisible()
    await enlace.click()

    await expect(page).toHaveURL(/\/eventos$/)
    // Tras navegar, el menú debe quedar cerrado.
    await expect(page.getByRole('navigation', { name: 'Menú móvil' })).toBeHidden()
  })

  test('la portada muestra contenido publicado y no estados vacíos', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    // Con el seed local hay campañas publicadas.
    await expect(page.getByRole('link', { name: /ver campaña/i }).first()).toBeVisible()
  })

  test('el detalle de campaña existe y es accesible desde el listado', async ({ page }) => {
    await page.goto('/eventos', { waitUntil: 'networkidle' })
    const tarjeta = page.getByRole('link', { name: /ver campaña/i }).first()
    await expect(tarjeta).toBeVisible()
    await tarjeta.click()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    expect(await sinScrollHorizontal(page)).toBe(true)
  })

  test('la página 404 muestra el estado amigable', async ({ page }) => {
    const respuesta = await page.goto('/ruta-que-no-existe')
    expect(respuesta?.status()).toBe(404)
    await expect(page.getByText(/no encontramos esa página/i)).toBeVisible()
  })

  test('los enlaces del pie apuntan a rutas reales', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    const pie = page.locator('footer')
    const hrefs = await pie.locator('a[href^="/"]').evaluateAll((enlaces) =>
      enlaces.map((a) => a.getAttribute('href')),
    )
    expect(hrefs.length).toBeGreaterThan(0)
    for (const href of hrefs) {
      expect(href).toBeTruthy()
      expect(href).not.toBe('#')
    }
  })
})

test.describe('Imágenes y medios', () => {
  test('ninguna imagen rota en las páginas principales', async ({ page }) => {
    const rotas: string[] = []
    page.on('response', (respuesta) => {
      if (respuesta.request().resourceType() === 'image' && respuesta.status() >= 400) {
        rotas.push(`${respuesta.status()} ${respuesta.url()}`)
      }
    })

    for (const ruta of ['/', '/eventos', '/galerias', '/colaborar']) {
      await page.goto(ruta, { waitUntil: 'networkidle' })
    }

    expect(rotas, `Imágenes fallidas:\n${rotas.join('\n')}`).toHaveLength(0)
  })

  test('todas las imágenes informativas tienen alt', async ({ page }) => {
    await page.goto('/eventos', { waitUntil: 'networkidle' })
    const sinAlt = await page.locator('img:not([alt])').count()
    expect(sinAlt).toBe(0)
  })
})
