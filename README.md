# Greta Frontend

Frontend del sistema de gestión clínica y comercial para veterinarias **Greta**, construido con **Vue 3**, **Nuxt 4** y **Nuxt UI 4**.

## Stack

- Vue 3 + TypeScript
- Nuxt 4 (SSR)
- Nuxt UI 4 + Tailwind CSS 4
- Pinia para la sesión
- API REST de Greta (`/api/v1`)

## Requisitos

- Node.js 22 o superior
- pnpm
- La API de Greta corriendo en `http://127.0.0.1:8000`

## Instalación

```bash
pnpm install
cp .env.example .env
pnpm dev
```

La aplicación queda en `http://127.0.0.1:3000`.

### Variables de entorno

```text
NUXT_PUBLIC_API_BASE=/api/v1
NUXT_API_BASE_SERVER=http://127.0.0.1:8000/api/v1
NUXT_API_PROXY_TARGET=http://127.0.0.1:8000
```

En desarrollo el navegador llama a `/api/v1/**` en el mismo origen. Nuxt lo redirige a la API con `routeRules`, así evitamos problemas de CORS. El servidor de Nuxt habla directo con `NUXT_API_BASE_SERVER`.

Si la API está en otro host, cambia las tres variables.

## Cuentas de prueba

Las mismas del seeder del backend. Todas usan la contraseña `password`.

| Rol | Correo |
| --- | --- |
| Administrador | `admin@greta.com` |
| Veterinario | `veterinario@greta.com` |
| Propietario | `propietario@greta.com` |

## Módulos

- **Panel**: resumen de citas, mascotas, próximas dosis, inventario y ventas.
- **Agenda**: citas con filtros por fecha y estado, creación, edición y cambio de estado.
- **Mascotas**: listado, registro, edición y ficha con carné preventivo e historia clínica.
- **Consultas**: registro clínico con signos vitales y productos usados.
- **Tratamientos**: vacunas y desparasitaciones con alertas de próximas dosis.
- **Ventas**: venta directa en modo POS o factura electrónica, detalle, pagos mixtos, anulación y devoluciones.
- **Productos**: catálogo de productos y servicios, inventario y stock bajo.
- **Terceros**: propietarios, proveedores y empleados (solo admin).
- **Veterinarios**: perfiles profesionales del equipo.
- **Usuarios**: cuentas y roles (solo admin).
- **Configuración**: datos de la clínica, prefijos de consecutivos y facturación electrónica (edición solo admin, lectura para los demás roles).

La navegación y las acciones se adaptan al rol autenticado. La API sigue siendo la que valida los permisos.

## Estructura

```text
app/
  assets/css/        Tema y estilos base
  components/        Componentes compartidos
  composables/       useApi, manejo de errores, debounce
  layouts/           Layout del dashboard y de autenticación
  middleware/        Guard global de sesión
  pages/             Rutas de la aplicación
  stores/            Sesión con Pinia
  types/             Tipos de la API
  utils/             Formatos y catálogos de etiquetas
```

## Comandos

```bash
pnpm dev          # servidor de desarrollo
pnpm build        # build de producción
pnpm preview      # previsualizar el build
pnpm lint         # ESLint
pnpm typecheck    # chequeo de tipos
```

## Notas

- Los montos se manejan en pesos colombianos y el backend ya entrega los valores finales con IVA incluido.
- Las fechas se muestran en hora de Bogotá sin depender del ICU del navegador, para evitar diferencias entre SSR y cliente.
- El token se guarda en la cookie `greta_token` con expiración de siete días.
- Los consecutivos internos son fijos: `POS-0001`, `FE-0001` y `NC-0001`; la numeración electrónica se gestiona en Factus.
- La opción de factura electrónica en ventas solo se habilita si la clínica tiene `is_electronic_invoicing_enabled` activo en `GET /settings`.
- La discriminación de IVA en ventas la define `is_vat_responsible` en la configuración de la clínica.
