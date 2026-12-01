'use client'

import { Clock, Mail, MapPin, Phone, Search } from 'lucide-react'
import { useMemo, useState } from 'react'

import { cn } from '../../lib/utils'
import { EstadoVacio } from '../shared/EstadoVacio'
import { Input } from '../shared/Campos'

export interface PuntoColaboracion {
  id: number
  nombre: string
  tipo?: string | null
  contacto?: string | null
  responsable?: string | null
  horarios?: { dia?: string | null; desde?: string | null; hasta?: string | null }[] | null
  ubicacion: {
    nombre?: string | null
    direccion?: string | null
    ciudad?: string | null
    provincia?: string | null
    contacto?: string | null
    horarios?: { dia?: string | null; desde?: string | null; hasta?: string | null }[] | null
  } | null
}

function textoHorario(h: { dia?: string | null; desde?: string | null; hasta?: string | null }): string {
  const partes = [h.dia, h.desde && h.hasta ? `${h.desde} – ${h.hasta}` : h.desde ?? h.hasta].filter(Boolean)
  return partes.join(': ')
}

/** Listado de puntos de recepción con búsqueda y filtro por tipo. */
export function ListadoPuntos({ puntos }: { puntos: PuntoColaboracion[] }) {
  const [busqueda, setBusqueda] = useState('')
  const [tipo, setTipo] = useState<'todos' | 'oficina' | 'externo'>('todos')

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase()
    return puntos.filter((p) => {
      if (tipo !== 'todos' && (p.tipo ?? 'externo') !== tipo) return false
      if (!q) return true
      const texto = [p.nombre, p.ubicacion?.direccion, p.ubicacion?.ciudad, p.responsable]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return texto.includes(q)
    })
  }, [puntos, busqueda, tipo])

  const filtros = [
    { valor: 'todos' as const, etiqueta: 'Todos' },
    { valor: 'oficina' as const, etiqueta: 'Oficinas' },
    { valor: 'externo' as const, etiqueta: 'Puntos externos' },
  ]

  return (
    <div>
      {/* Controles */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-neutral-400"
          />
          <Input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre, dirección o ciudad…"
            aria-label="Buscar puntos de recepción"
            className="pl-10"
          />
        </div>
        <div role="group" aria-label="Filtrar por tipo" className="flex gap-2">
          {filtros.map((f) => (
            <button
              key={f.valor}
              type="button"
              aria-pressed={tipo === f.valor}
              onClick={() => setTipo(f.valor)}
              className={cn(
                'h-10 rounded-md border px-4 text-sm font-medium transition-colors',
                tipo === f.valor
                  ? 'border-brand-600 bg-brand-600 text-white'
                  : 'border-border-strong bg-white text-neutral-700 hover:bg-neutral-50',
              )}
            >
              {f.etiqueta}
            </button>
          ))}
        </div>
      </div>

      {puntos.length === 0 ? (
        <EstadoVacio
          titulo="No hay puntos de recepción activos"
          descripcion="Próximamente habilitaremos nuevos puntos de donación."
          icono={MapPin}
        />
      ) : filtrados.length === 0 ? (
        <EstadoVacio
          titulo="Sin resultados"
          descripcion="No encontramos puntos que coincidan con tu búsqueda."
          icono={Search}
        />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtrados.map((punto) => {
            const horarios = punto.horarios?.length ? punto.horarios : punto.ubicacion?.horarios ?? []
            return (
              <li
                key={punto.id}
                className="flex flex-col rounded-xl border border-border bg-surface p-5 shadow-xs transition-all duration-200 hover:border-neutral-300 hover:shadow-md"
              >
                <div className="mb-3 flex items-start justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-foreground">{punto.nombre}</h3>
                  <span
                    className={cn(
                      'shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold',
                      punto.tipo === 'oficina'
                        ? 'bg-blue-brand-50 text-blue-brand-700'
                        : 'bg-neutral-100 text-neutral-600',
                    )}
                  >
                    {punto.tipo === 'oficina' ? 'Oficina' : 'Externo'}
                  </span>
                </div>

                <div className="space-y-2 text-sm text-muted-foreground">
                  {punto.ubicacion?.direccion || punto.ubicacion?.ciudad ? (
                    <p className="flex items-start gap-2">
                      <MapPin aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" />
                      <span>
                        {punto.ubicacion.direccion}
                        {punto.ubicacion.direccion && punto.ubicacion.ciudad ? ', ' : ''}
                        {punto.ubicacion.ciudad}
                      </span>
                    </p>
                  ) : null}

                  {horarios.length > 0 ? (
                    <p className="flex items-start gap-2">
                      <Clock aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-blue-brand-600" />
                      <span>{horarios.filter(Boolean).map(textoHorario).join(' · ')}</span>
                    </p>
                  ) : null}

                  {punto.contacto || punto.ubicacion?.contacto ? (
                    <p className="flex items-start gap-2">
                      <Phone aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-blue-brand-600" />
                      <span>{punto.contacto ?? punto.ubicacion?.contacto}</span>
                    </p>
                  ) : null}

                  {punto.responsable ? (
                    <p className="flex items-start gap-2">
                      <Mail aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
                      <span>Responsable: {punto.responsable}</span>
                    </p>
                  ) : null}
                </div>

                {punto.ubicacion?.direccion ? (
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                      [punto.ubicacion.direccion, punto.ubicacion.ciudad].filter(Boolean).join(', '),
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-brand-600 transition-colors hover:text-brand-700"
                  >
                    <MapPin aria-hidden className="h-4 w-4" />
                    Ver en el mapa
                  </a>
                ) : null}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
