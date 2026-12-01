import { Inter, Plus_Jakarta_Sans } from 'next/font/google'

/**
 * Tipografía del sistema:
 * - Plus Jakarta Sans (variable): titulares, con personalidad y jerarquía.
 * - Inter (variable): texto corrido, alta legibilidad en cuerpo.
 * Ambas se autoalojan (sin peticiones externas) vía next/font.
 */
export const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
  weight: ['500', '600', '700', '800'],
})

export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

/** Clase combinada para aplicar ambas variables en el root layout. */
export const claseTipografia = `${jakarta.variable} ${inter.variable}`
