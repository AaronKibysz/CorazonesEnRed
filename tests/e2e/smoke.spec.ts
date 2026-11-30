import { expect, test } from '@playwright/test'

test('la portada carga y muestra el título', async ({ page }) => {
  await page.goto('/')
  await expect(page).toHaveTitle(/Corazones en RED/)
  await expect(page.getByRole('heading', { name: /Corazones en RED/i })).toBeVisible()
})

test('el sitemap responde', async ({ request }) => {
  const res = await request.get('/sitemap.xml')
  expect(res.ok()).toBeTruthy()
})