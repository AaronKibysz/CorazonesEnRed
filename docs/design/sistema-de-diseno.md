# Sistema de diseño — Corazones en RED

Referencia del rediseño visual del portal público y del panel administrativo (CMS).
Todos los tokens y componentes viven en el repositorio; no hay dependencia de
servicios externos de diseño.

> **Alcance:** rediseño visual. No se modificaron reglas de negocio, permisos ni
> access control. Ver `AGENTS.md` §1 y §4.

## 1. Identidad

Tomada del logotipo institucional de RED RE/MAX Mendoza Solidaria.

| Rol | Valor | Uso |
|---|---|---|
| Rojo institucional | `#D81828` | Acento principal: CTA, indicadores, estados activos |
| Rojo oscuro | `#B31421` | Hover/activo del rojo |
| Azul secundario | `#0038A0` | Apoyo editorial: fondos CTA, iconos secundarios, foco |
| Tinta | `#101010` | Texto y fondos oscuros |
| Gris medio | `#484850` | Texto secundario |
| Blanco | `#FFFFFF` | Superficie |
| Gris claro | `#F5F6F8` | Superficie alternada (secciones, tarjetas) |

Regla: el rojo es **acento**, no fondo de páginas largas. El azul se usa para
bloques institucionales (CTA de "Dónde colaborar") y apoyo visual.

## 2. Tipografía

- **Plus Jakarta Sans** (`--font-jakarta`): titulares, display, etiquetas del CMS.
- **Inter** (`--font-inter`): texto corrido, interfaz, formularios.

Ambas se sirven con `next/font` (autoalojadas, sin peticiones a terceros).
Declaración: `src/lib/tipografia.ts`.

Escala (tokens en `src/app/globals.css`, bloque `@theme`):

| Token | Uso |
|---|---|
| `text-display` | Hero |
| `text-h1` … `text-h4` | Jerarquía de páginas y secciones |
| `text-body` / `text-body-lg` | Párrafos |
| `text-caption` | Metadatos, fechas, etiquetas |

## 3. Tokens y utilidades

Todo en `src/app/globals.css` con sintaxis Tailwind 4 (`@theme`):

- **Marca:** `brand-50 … brand-950` (rojo), `blue-brand-50 … 950` (azul).
- **Neutrales:** `neutral-0 … 950`.
- **Semánticos:** `background`, `foreground`, `surface`, `surface-alt`,
  `muted-foreground`, `border`, `border-strong`.
- **Radios:** `radius-sm/md/lg/xl/2xl`. **Sombras:** `shadow-xs/sm/md`.
- **Movimiento:** keyframes `fade-in`, `fade-in-up`, `scale-in` con
  `prefers-reduced-motion` desactivando transiciones.
- **Utilidades:** `container-page` (ancho máximo + padding responsivo),
  `eyebrow` (antetítulo en mayúsculas con tracking).

`src/lib/utils.ts` exporta `cn()` (clsx + tailwind-merge).

## 4. Componentes

### Base (`src/components/shared/`)

| Componente | Descripción |
|---|---|
| `Boton` | cva con variantes `primario`, `contorno`, `fantasma`, `secundario`; tamaños `sm/md/lg` |
| `Tarjeta` | Contenedor con borde, radio y sombra sutiles |
| `EncabezadoSeccion` | Antetítulo + título + descripción + acción (nivel configurable `h1/h2`) |
| `EstadoVacio` | Mensaje + icono + acción opcional para listas sin datos |
| `Esqueleto` / `EsqueletoTarjeta` | Carga con `aria-busy` |
| `Ruta` | Breadcrumbs con `aria-label` |
| `ImagenMedia` | `next/image` sobre `media` de Payload; fallback neutro si no hay archivo |
| `Campos` | `Input` con mensajes de error ligados por `aria-describedby` |
| `Insignia` / `InsigniasEstado` | Badges de estado (evento, publicación) |

### Portal (`src/components/public/`)

`SitioHeader`, `SitioFooter`, `HeroInicio`, `TarjetaCampana`,
`TarjetaEditorial`, `ListadoPuntos`, `VisorGaleria` (lightbox accesible con
teclado y foco atrapado vía Radix Dialog).

### CMS (`src/components/admin/`)

`PanelInicio`: accesos rápidos del dashboard filtrados por `permissions`
derivadas del usuario autenticado en el servidor.

## 5. Decisiones de composición

El objetivo era **evitar la grilla de tarjetas idénticas** en todas las páginas:

- **Inicio:** hero editorial con fotografía → campañas con tarjeta destacada
  (2 columnas) + tarjetas estándar → sección de novedades en fondo alternado con
  entrada principal grande → CTA institucional en azul → grilla compacta de
  oficinas.
- **Listados** (`/eventos`, `/novedades`, `/noticias`, `/galerias`): tarjetas
  con imagen y metadatos, encabezado con breadcrumbs y `EncabezadoSeccion`.
- **Detalle de evento:** cabecera a sangre con portada + barra lateral sticky de
  datos + cronograma en línea de tiempo.
- **Detalle de novedad/noticia:** columna editorial estrecha (`max-w-3xl`) con
  tipografía `prose`.
- **`/colaborar`:** buscador + filtros por tipo + tarjetas de punto con horarios
  y enlace a mapa + bloque "cómo colaborar" numerado.
- **`/sobre-nosotros`:** contenido desde el CMS (global `site-settings`), no
  hardcodeado.

## 6. Accesibilidad (WCAG 2.2 AA)

- Skip-link al contenido principal.
- Navegación con `aria-current="page"` y menú móvil con `aria-expanded` /
  `aria-controls`.
- Foco visible (`focus-visible`) con anillo de contraste en todo el portal.
- Imágenes informativas con `alt`; decorativas con `alt=""` + `aria-hidden`.
- Estados vacíos y de carga anunciados (`aria-busy`, `aria-live`).
- Contraste AA verificado por axe-core en la suite E2E.
- `prefers-reduced-motion` respetado globalmente.

## 7. Responsive

Matriz de pruebas: **375, 390, 768, 1024, 1440, 1920** px
(`tests/e2e/diseno.spec.ts`), verificando ausencia de scroll horizontal.

- Móvil (<1024 px): menú lateral accesible desde botón, CTA secundaria oculta
  hasta `sm`.
- Grillas: `grid-cols-1 → sm:2 → lg:3` (contenido) y `2 → 3 → 4` (oficinas).

## 8. CMS

- **Agrupación del sidebar** por `admin.group` en todas las colecciones:
  Campañas, Contenidos, Directorio, Ubicaciones, Datos, Sistema.
- **Tematización** en `src/app/(payload)/custom.scss`: variables CSS de Payload
  (`--theme-*`, `--font-body`, `--style-radius-*`) + acentos de marca en
  botones primarios, indicador de navegación activa y foco de campos.
- **Dashboard por rol** con accesos rápidos filtrados por permisos
  (`src/components/admin/PanelInicio.tsx`).
- `meta.titleSuffix` para el título del panel.

## 9. Contenido administrable

Regla 10 de `AGENTS.md`: nada de texto institucional hardcodeado.

| Contenido | Fuente |
|---|---|
| Hero de inicio | `site-settings.hero` (título, subtítulo, imagen, botón) |
| Sobre nosotros | `site-settings.sobreNosotros` |
| Pie de página | `site-settings.pie`, `site-settings.contacto`, `site-settings.redes` |
| Imagen de campaña | `events.portada` (nuevo campo, migración aditiva) |

## 10. Validación

- `npm run typecheck` → 0 errores.
- `npm run build` → OK.
- `npm run test` → 115 pruebas unitarias/integración en verde.
- `npm run test:e2e` → smoke + accesibilidad (axe-core) + responsive + estados.

## 11. Postergado (documentado, no implementado)

- **Storybook:** se pospuso por costo de mantenimiento. Si se retoma, catalogar
  aquí los componentes de `src/components/shared/`.
- **Mapa MapLibre** en `/colaborar`: decisión del usuario de no incluirlo en
  esta etapa; la página usa listado con enlace externo a Google Maps.
- **Animaciones con `motion`:** no se usa; el portal resuelve las transiciones con
  CSS. Se retiró la dependencia. Reincorporarla solo si una microinteracción lo justifica.
