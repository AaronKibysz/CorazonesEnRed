const formatoLargo: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long', year: 'numeric' }
const formatoCorto: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }

/** Fecha completa en español de Argentina, por ejemplo «5 de marzo de 2026». */
export function fechaLarga(valor: string | Date): string {
  return new Date(valor).toLocaleDateString('es-AR', formatoLargo)
}

/** Fecha abreviada en español de Argentina, por ejemplo «5 mar 2026». */
export function fechaCorta(valor: string | Date): string {
  return new Date(valor).toLocaleDateString('es-AR', formatoCorto)
}
