# NutriTSEAS – Convenciones del proyecto

App de aula para la UD6 (nutrición y suplementación) de «Valoración de la Condición Física», TSEAS, Colegio El Ope (Archena). Profe: Sebas. Alumnado: adultos (6-7 personas). Uso en móvil, en clase y en casa.

Desplegada en Vercel: `nutritseas.vercel.app`. Supabase proyecto: `ifdjhwprhqwowoepsgxk` (nombre: nutritseas). **Nunca crear otro proyecto Supabase.**

## Stack

- **Next.js** (App Router) · **React** · **TypeScript strict**
- **Tailwind CSS v4** – tokens como variables CSS en `globals.css` (`--nt-*`) y `@theme inline {}`
- **Supabase Auth** con `@supabase/ssr` (`createBrowserClient` / `createServerClient`)
- **Zustand v5** – store local en `src/lib/store.ts`, persiste en `localStorage` (solo perfil físico y progreso de quiz). **No consulta Supabase.**
- **lucide-react** para iconos
- **Vitest + Testing Library** para tests unitarios

## Estructura de rutas

```
/auth                      → Login/registro (email+contraseña)
/(app)/                    → Home: listado de módulos
/(app)/aprende             → Contenido teórico (nutrientes, macros, hidratación)
/(app)/menus               → Menús y timing de entreno
/(app)/menus/constructor   → Constructor de menús personalizado
/(app)/menus/panel-profe   → Gestión de menús (solo profe)
/(app)/suplementos         → Semáforo de evidencia, checklist, detector de bulos
/(app)/retos               → Quiz y juego de mitos
/(app)/calcular            → Calculadora energética (Mifflin-St Jeor)
/(app)/tareas              → Tareas con sistema de entregas
/(app)/clase               → Ranking de la clase (vista clasificación)
/(app)/clase/panel         → Panel del profe (alumnos, entregas, bloqueos)
/(app)/laboratorio         → Laboratorio: alimentos propios + creación de platos (4 pestañas)
/(app)/retos/laboratorio   → Reto del laboratorio: Modo Reto con platos aprobados (mismo componente que /menus)
/(app)/plato               → Mi plato: visualización de plato por sectores + pirámide nutricional (Fase 7)
/(app)/retos/estaciones    → Juego «Reto de las 8 estaciones»: dale de comer al deportista (Fase 7)
/(app)/jardin              → Jardín de los alimentos: 8 grupos, crece al regar cada día (Fase 7)
```

Todas las rutas `/(app)/*` están protegidas por `NavShell` (Server Component): redirige a `/auth` si no hay sesión, muestra pantalla de bloqueo si `estado='bloqueado'`.

## Autenticación y roles

- El registro es libre (email + contraseña). Al registrarse se crea automáticamente una fila en `perfiles` con `rol='alumno'` y `estado='activo'` (trigger en `auth.users`).
- El rol `profe` **solo se asigna manualmente** desde el Dashboard de Supabase (tabla `perfiles`, columna `rol`). Nunca se puede elegir en el registro ni en la app.
- El profe ve el Panel en `/clase/panel` y opciones extra en menús. Los alumnos no.
- Un alumno `bloqueado` ve una pantalla de bloqueo en cuanto carga cualquier ruta `(app)`. No puede interactuar con la app.

## Base de datos (Supabase `ifdjhwprhqwowoepsgxk`)

### Funciones SECURITY DEFINER (evitan recursión en RLS)
- `perfil_rol_actual()` → devuelve el rol del usuario en sesión
- `perfil_estado_actual()` → devuelve el estado del usuario en sesión
- Las dos anteriores: **revocadas a `anon` (y a PUBLIC); solo `authenticated`** (migración 0013, 13 dic 2026). Las reglas RLS las usan, por eso los usuarios con sesión las conservan.
- `fn_sumar_xp(p_xp integer, p_fuente text DEFAULT 'otro')` → suma XP al alumno activo; devuelve `jsonb {ok, xp, total_dia}` o `{ok: false, msg}`. Límites: 1–60 XP por llamada; fuentes controladas (`jardin`, `quiz`, `estaciones`, `menu_reto`) solo dan XP la primera vez del día (hora Madrid); tope global 150 XP/alumno/día. **Revocado a `anon`; solo `authenticated`.**
- `fn_aprobar_entrega(uuid, integer)` → aprueba entrega y da XP
- `fn_asignar_logro(uuid, uuid)` → asigna logro manual

### Tablas relevantes
- `xp_log(id, alumno_id, fuente, xp, created_at)` – registro append-only de cada suma de XP. RLS: alumno lee solo sus filas; nadie inserta directamente (solo `fn_sumar_xp`). Índice por `(alumno_id, fecha_madrid, fuente)`.

### Vistas
- `ranking_clase` – solo `SELECT`, solo `authenticated`. Desde el 13 dic 2026 (migración 0013) es `security_invoker = true` y lee de `privado.ranking_clase_filas()`: una función SECURITY DEFINER que solo devuelve `id, nombre, xp, nivel, racha` de los alumnos activos. Así el alumno ve la clasificación sin poder leer la tabla `perfiles` de sus compañeros (tiene `nacimiento` y `clase_id`). El esquema `privado` no está publicado en la API; solo `authenticated` tiene acceso a él y a la función. Con esto desaparece el aviso `security_definer_view` de Supabase. **No** abrir `perfiles` con una regla nueva para el ranking.

### Triggers
- `trg_alta_directa` ON `perfiles` BEFORE INSERT → fija `estado='activo'` y `rol='alumno'`
- `trg_crear_perfil` ON `auth.users` → crea fila en `perfiles` al registrarse

### Migraciones documentadas
- `supabase/migrations/0001_estado_actual.sql` – snapshot del estado de la BD (referencia)
- `supabase/migrations/0002_cerrar_huecos_ranking_y_xp.sql` – refuerzo de ranking y fn_sumar_xp
- `supabase/migrations/0003_laboratorio.sql` – tablas `platos` y `alimentos_propios` con RLS (Fase 6)
- `supabase/migrations/0004_fix_trigger_estado.sql` – permite alumno borrador↔pendiente; solo profe puede aprobar/rechazar
- `supabase/migrations/0005_xp_log_y_control_diario.sql` – tabla `xp_log`, nueva firma `fn_sumar_xp(integer, text)`, límites diarios (hora Madrid)
- `supabase/migrations/0013_avisos_seguridad_pendientes.sql` – sin `anon` en `perfil_rol_actual`/`perfil_estado_actual`; `ranking_clase` en modo invocador sobre `privado.ranking_clase_filas()` (aplicada desde EntrenaTSEAS, 13 dic 2026)

## Colores del sistema (siempre por variable CSS)

| Token | Uso |
|---|---|
| `--nt-dark` | Texto de títulos, sidebar |
| `--nt-mid` | Acento, links activos |
| `--nt-bg` | Fondo de página |
| `--nt-card` | Fondo de tarjetas |
| `--nt-line` | Bordes, divisores |
| `--nt-soft` | Texto secundario |
| `--nt-g / --nt-gbg` | Semáforo verde |
| `--nt-a / --nt-abg` | Semáforo ámbar |
| `--nt-r / --nt-rbg` | Semáforo rojo |

**Nunca** escribir colores hex directos en componentes. Usar siempre `var(--nt-*)`.

**Nada de blanco directo** (`text-white`, `#fff`, `"white"`, `rgba(255,255,255,…)`) en `src/app` ni `src/components`: encima del morado se usa `--nt-on-mid`. Lo vigila `src/test/sin-blanco-directo.test.ts`; si un caso de verdad necesita blanco, se añade a su lista de excepciones con el motivo. Todo texto debe llegar a 4,5:1 en claro y en oscuro.

## Sistema de diseño

**Regla:** toda pantalla nueva usa los componentes de `src/components/ui/`. No crear `div` con estilos sueltos cuando existe un componente para ello.

### Componentes disponibles

| Componente | Para qué | Cuándo usarlo |
|---|---|---|
| `Card` | Contenedor base `rounded-xl border` con tokens de color | Cualquier bloque de contenido agrupado (tarjetas, secciones) |
| `HeroCard` | Tarjeta de acento con gradiente `--nt-dark → --nt-mid` | El bloque protagonista de la pantalla (kcal, plato, nombre) |
| `Accordion` | Sección plegable; barra lateral de color opcional (`accentColor`) | Suplementos, mitos, contenido largo que se puede colapsar |
| `Chip` | Etiqueta pequeña con color semáforo o neutro (`g/a/r/dark/soft`) | Categorías inline, semáforos, badges de estado |
| `FabButton` | Botón flotante redondeado grande (`rounded-full`) | Acción principal de la pantalla (Añadir, Escanear, Guardar) |
| `SearchBar` | Input de búsqueda con icono lupa integrado | Filtrar listas de alimentos, platos, suplementos |
| `CategoryGrid` | Rejilla de 2 o 3 columnas de tarjetas enlazadas (`Link`) | Hub de inicio y menús de categorías de módulos |
| `NutrientRow` | Fila de macronutriente: punto de color, label, valor, barra opcional | Desglose de macros (proteína, HC, grasa, fibra) |
| `ProgressRing` | Círculo SVG de progreso con contenido central personalizable | Kcal o proteína como protagonista visual redondo |
| `BottomSheet` | Panel deslizante desde abajo con overlay oscuro | Detalles, pickers, confirmaciones sin salir de pantalla |
| `Tabs` | Selector de pestaña: `segmented` (caja) o `pill` (pildoras con scroll) | Alternar entre vistas o filtros dentro de una pantalla |
| `EmptyState` | Estado vacío centrado: emoji, título, descripción, acción opcional | Listas sin resultados o pantallas sin datos iniciales |
| `Toast` | Notificación temporal flotante (`success/error/info`) | Feedback de acciones: guardado, error, confirmación |
| `Skeleton` / `SkeletonCard` | Placeholder animado de carga | Sustituir contenido mientras llega de Supabase |

### Tokens nuevos (además de la tabla de colores)

| Token | Uso |
|---|---|
| `--nt-light` | Fondo suave de acento (chips `dark`, fondos destacados) |
| `--nt-ink` | Texto de cuerpo con máximo contraste |
| `--nt-on-mid` | Texto e iconos **encima de un fondo sólido** `--nt-dark`, `--nt-mid` o `--nt-soft` (botones, pestaña activa, HeroCard, barra lateral). Blanco en claro, casi negro en oscuro. Para texto secundario: `color-mix(in srgb, var(--nt-on-mid) 85%, transparent)` o `text-nt-on-mid/85`. Nunca más transparente que 85 %. |
| `--nt-a-text` | Texto **ámbar** (avisos, estado «pendiente», semáforo ámbar) sobre `--nt-abg`, `--nt-card` o `--nt-bg`. `--nt-a` queda solo para bordes, barras, puntos e iconos. |
| `--nt-carb` / `--nt-prot` / `--nt-fat` | Colores fijos de macros: hidratos, proteína, grasa (puntos y barras de `NutrientRow`) |
| `--nt-green` | Verde de acento para estados positivos no semafóricos |
| `--nt-r-sm … --nt-r-2xl`, `--nt-r-full` | Escala de radios de esquina (0.5rem → 1.5rem, píldora) |
| `--nt-s-sm` / `--nt-s-md` / `--nt-s-lg` | Sombras (tarjeta, flotante, modal) |
| `--nt-t-xs … --nt-t-xl` | Escala de tamaños de texto (0.75rem → 1.375rem) |
| `--nt-sp-1 … --nt-sp-8` | Escala de espaciado (0.25rem → 2rem) |

Los tokens de base y de semáforo tienen versión oscura en `globals.css` (`prefers-color-scheme: dark` y `[data-theme="dark"]`); los de macros y `--nt-green` son iguales en ambos modos.

### Espaciado estándar

```
Contenedor:    px-4 py-6 max-w-2xl mx-auto pb-safe
Entre secciones: space-y-6
Cabecera de sección: mb-4 (texto sm font-semibold --nt-dark)
Listas de tarjetas: space-y-4
```

### Navegación (BottomNav)

5 pestañas fijas. Icono activo con barrita `h-0.5 w-8` arriba, `text-[11px]`.

- **Alumno:** Inicio (`/`) · Mi dieta (`/dieta`) · Aprende (`/aprende`) · Retos (`/retos`) · Clase (`/clase`)
- **Profe:** Inicio (`/`) · Mi dieta (`/dieta`) · Aprende (`/aprende`) · Retos (`/retos`) · Panel (`/clase/panel`)

Suplementos, Laboratorio y Tareas son accesibles desde las tarjetas de Inicio, no desde el nav.

## Reglas de seguridad (NO tocar sin consenso)

1. Sin IMC, "peso ideal" ni comparaciones de cuerpos.
2. Menores de 18 → sin déficit calórico, sin dosis de suplementos.
3. Objetivo calórico nunca baja del metabolismo basal (implementado en `nutricion.ts`).
4. Todas las pantallas con cifras llevan el aviso: "Orientativo, para adultos sanos. No sustituye a un médico o dietista-nutricionista."
5. Suplementos "r" (rojo) → siempre "no recomendado", nunca con dosis.
6. Cafeína limitada a 400 mg/día de referencia adulto.
7. Datos de peso/talla/edad: solo en `localStorage`, nunca a servidor externo.

## Convenciones de código

- Componentes de cliente: `"use client"` al inicio del fichero.
- Server Components: usan `createClient()` de `src/lib/supabase/server.ts`.
- Client Components: usan `createClient()` de `src/lib/supabase/client.ts`.
- Funciones puras (lib): sin estado, sin efectos secundarios.
- Tests: junto al fichero que prueban (`*.test.ts`).
- Sin comentarios obvios. Solo comentar WHY si no es evidente.

## Comandos

```
npm run dev      → servidor local
npm test         → Vitest
npm run typecheck → tsc --noEmit
npm run build    → build de producción
```

Antes de cada commit: test + typecheck + build en verde.
