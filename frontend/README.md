# 🐾 Rescue Connect - Frontend

<div align="center">

![Status](https://img.shields.io/badge/Status-Production_Ready-green)
![Angular](https://img.shields.io/badge/Angular-21-red?logo=angular)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript)
![PrimeNG](https://img.shields.io/badge/PrimeNG-21-007ACC)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4.1-38B2AC?logo=tailwind-css)
![Socket.IO](https://img.shields.io/badge/Socket.IO_Client-4.8-010101?logo=socket.io)

</div>

Aplicación web frontend para la plataforma de adopción de mascotas Rescue Connect, desarrollada con Angular, Standalone Components, Signals, PrimeNG y Tailwind CSS.

> **Nota**: Este es el frontend de Rescue Connect. El proyecto completo es un monorepo que incluye tanto el frontend como el [backend](../backend). Para instrucciones generales del proyecto, consulta el [README principal](../README.md).

---

## 📋 Tabla de Contenidos

- [Descripción General](#-descripción-general)
- [Demo](#-demo)
- [Tecnologías](#-tecnologías)
- [Características Implementadas](#-características-implementadas)
- [Notificaciones en Tiempo Real](#-notificaciones-en-tiempo-real)
- [Instalación](#-instalación)
- [Scripts Disponibles](#-scripts-disponibles)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Configuración](#-configuración)
- [Desarrollo](#-desarrollo)

---

## 🎯 Descripción General

Rescue Connect Frontend ofrece una interfaz moderna, responsiva y con soporte de tema claro/oscuro para:

- **Explorar mascotas** disponibles para adopción con filtros, ordenamiento y favoritos
- **Autenticación completa** (registro, login, recuperación y restablecimiento de contraseña)
- **Gestionar solicitudes de adopción** desde el perfil de usuario
- **Recibir notificaciones en tiempo real** (campana interactiva y toasts) vía Socket.IO
- **Administrar la plataforma** desde el dashboard administrativo (métricas, mascotas, usuarios y adopciones)

---

## 🌐 Demo

**[Ver aplicación en vivo →](https://rescue-connect-rs.vercel.app)**

---

## 🛠 Tecnologías

### Core

- **Angular 21** - Standalone Components, Signals
- **TypeScript 5.9** - Tipado estático con path aliases
- **RxJS 7.8** - Programación reactiva
- **socket.io-client 4.8.3** - Recepción de notificaciones en tiempo real

### UI/UX y Visualización

- **PrimeNG 21** (`@primeuix/themes` + preset personalizado)
- **Tailwind CSS 4.1** + `tailwindcss-primeui`
- **Chart.js 4.5** - Gráficos estadísticos en el dashboard administrativo
- **Lucide Angular** y **PrimeIcons** - Iconografía
- **@emailjs/browser** - Formulario de contacto / reportes

### Herramientas de Desarrollo y Testing

- **Angular CLI 21**
- **Vitest 4** - Tests unitarios
- **Prettier** - Formateo de código

---

## ✨ Características Implementadas

### 🏠 Sitio Público e Informativo

- **Landing**: Hero, mascotas destacadas, cómo funciona, testimonios y FAQ
- **Catálogo**: Listado paginado con filtros por especie, género, tamaño, estado, búsqueda y vista detallada con galería de imágenes
- **Páginas informativas**: `how-it-works`, `requirements`, `about`, `shelters`, `save-lives`, `contact`, `report`, `legal`

### 🔐 Autenticación

- Login, registro, recuperación de contraseña y restablecimiento
- `AuthInterceptor` (adjunta `Authorization: Bearer <token>`) y `ErrorInterceptor` (manejo centralizado y toasts de error)
- Guards: `authGuard`, `adminGuard` y `guestGuard`

### 👤 Panel de Usuario

- **Mi Perfil**: Visualización, edición de datos personales, eliminación de cuenta y switch para activar/desactivar **notificaciones por email**
- **Mis Solicitudes**: Seguimiento de estado y cancelación de solicitudes pendientes
- **Mis Adopciones**: Mascotas adoptadas por el usuario
- **Mis Favoritos**: Gestión de mascotas favoritas
- **Seguridad**: Cambio de contraseña

### 🛠️ Panel Administrativo

- **Dashboard**: Métricas generales y gráficos mensuales de adopciones
- **Gestión de Mascotas**: Crear, editar, eliminar y administrar imágenes
- **Gestión de Usuarios**: Listado con filtros, creación, edición y desactivación
- **Gestión de Adopciones**: Revisión, detalle, aprobación y rechazo de solicitudes con notas administrativas

---

## 🔔 Notificaciones en Tiempo Real

El flujo de notificaciones está centralizado en [`NotificationService`] y [`NotificationBell`]:

### Funcionamiento

1. `App` (`src/app/app.ts`) inyecta `NotificationService` desde el arranque para que la conexión Socket.IO permanezca activa en cualquier ruta autenticada.
2. Cuando `AuthService.currentUser$` emite un usuario autenticado, `NotificationService`:
   - Abre la conexión WebSocket contra `environment.apiUrl` enviando `auth: { token }`.
   - Consulta el conteo inicial de no leídas y lo resincroniza en reconexiones.
   - Escucha el evento `new_notification` dentro de `NgZone.run(...)`, evita duplicados por `_id`, actualiza las signals `notifications` y `unreadCount` y muestra un toast mediante `MessageService`.
   - Al cerrar sesión, desconecta el socket y limpia el estado.
3. El componente reutilizable `<app-notification-bell />` se muestra en:
   - **`Navbar`** (`MainLayout` y `ProfileLayout`)
   - **`Sidebar`** y barra superior móvil de **`DashboardLayout`** (panel de administración, ya que no renderiza `<app-navbar />`)
4. Desde la campanita los usuarios y administradores pueden:
   - Ver el badge con el total de no leídas (`9+` si supera 9)
   - Cargar notificaciones paginadas y usar **"Cargar más"**
   - Marcar una notificación como leída, marcar todas o eliminarlas
   - Navegar al hacer click hacia `/admin/adoptions` (admins / `adoption_created`) o `/profile/my-requests` (usuarios)

---

## 📦 Instalación

### Requisitos Previos

- **Node.js** >= 18.x
- **pnpm** >= 10.x (recomendado) o npm

### Pasos de Instalación

```bash
git clone https://github.com/emmanuel-cruz-dev/rescue-connect.git
cd rescue-connect/frontend

# Instalar dependencias
pnpm install
```

---

## 🚀 Scripts Disponibles

```bash
# Iniciar servidor de desarrollo (http://localhost:4200/)
pnpm start

# Generar environments y compilar para producción (dist/)
pnpm build

# Compilar en modo watch (desarrollo)
pnpm watch

# Ejecutar tests unitarios con Vitest
pnpm test
```

> **Nota sobre `pnpm build`**: Ejecuta `node scripts/set-env.js && ng build`, lo cual regenera `src/environments/environment.ts` y `src/environments/environment.prod.ts` usando variables de entorno (`EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`). Si solo querés validar el build sin sobrescribir los archivos de environment, podés ejecutar `npx ng build --configuration development`.

---

## 📁 Estructura del Proyecto

```text
frontend/
├── scripts/
│   └── set-env.js                          # Generación de environments para deploy
├── src/
│   ├── app/
│   │   ├── core/
│   │   │   ├── enums/                      # pet-type.enum.ts
│   │   │   ├── guards/                     # auth, admin, guest
│   │   │   ├── interceptors/               # auth.interceptor.ts, error.interceptor.ts
│   │   │   ├── models/                     # adoption-request, api-response, auth, dashboard, notification, pet, user
│   │   │   ├── services/                   # api, auth, favorites, notification, storage, theme
│   │   │   └── strategies/                 # AppTitleStrategy
│   │   │
│   │   ├── features/
│   │   │   ├── about/
│   │   │   ├── admin/                      # dashboard, pets-management, pet-form, users-management, user-form, adoptions-management
│   │   │   ├── adoptions/                  # adoption.service.ts, adoption-flow.service.ts
│   │   │   ├── auth/                       # login, register, forgot-password, reset-password
│   │   │   ├── contact/
│   │   │   ├── errors/
│   │   │   ├── home/
│   │   │   ├── how-it-works/
│   │   │   ├── legal/
│   │   │   ├── pets/                       # pet-list, pet-detail, pet-card, pet-filters
│   │   │   ├── profile/                    # my-profile, my-requests, my-adoptions, my-favorites, change-password
│   │   │   ├── report/
│   │   │   ├── requirements/
│   │   │   ├── save-lives/
│   │   │   └── shelters/
│   │   │
│   │   ├── layouts/
│   │   │   ├── auth-layout/
│   │   │   ├── dashboard-layout/           # Panel admin (incluye NotificationBell en móvil y sidebar)
│   │   │   ├── empty-layout/
│   │   │   ├── main-layout/
│   │   │   └── profile-layout/
│   │   │
│   │   ├── shared/
│   │   │   ├── components/                 # navbar, sidebar, notification-bell, footer, adoption-dialog, pet-gallery, etc.
│   │   │   ├── directives/
│   │   │   ├── pipes/
│   │   │   └── primeng/                    # primeng.imports.ts, my-preset.ts, locale-es.ts
│   │   │
│   │   ├── app.ts                          # Componente raíz (inicializa NotificationService)
│   │   ├── app.routes.ts
│   │   └── app.config.ts
│   │
│   ├── assets/
│   ├── environments/                       # environment.ts (gitignored) y environment.prod.ts
│   ├── index.html
│   ├── main.ts
│   └── styles.css
│
├── angular.json
├── package.json
├── tsconfig.json
└── README.md
```

---

## ⚙️ Configuración

### Variables de Entorno

Para desarrollo local, creá o editá `src/environments/environment.ts` (ignorado en Git):

```typescript
export const environment = {
  production: false,
  emailjs: {
    serviceId: 'YOUR_SERVICE_ID',
    templateId: 'YOUR_TEMPLATE_ID',
    publicKey: 'YOUR_PUBLIC_KEY',
  },
  apiUrl: 'http://localhost:3000',
};
```

En producción (`src/environments/environment.prod.ts`), `apiUrl` apunta a `https://rescue-connect-kkfo.onrender.com`.

---

## 💻 Desarrollo

### Servidor de Desarrollo

```bash
pnpm start
```

Navegá a `http://localhost:4200/`. Asegúrate de tener el backend corriendo en `http://localhost:3000` (o la URL configurada en `apiUrl`) para probar autenticación, endpoints REST y notificaciones por Socket.IO.

### Testing

```bash
pnpm test
```

---

## 🔗 Enlaces Relacionados

- **[Backend API](../backend/README.md)**: Documentación del backend y Socket.IO
- **[README Principal](../README.md)**: Documentación general del proyecto
- **[Angular Docs](https://angular.dev/)**: Documentación oficial de Angular
- **[PrimeNG](https://primeng.org/)**: Documentación de PrimeNG
- **[Tailwind CSS](https://tailwindcss.com/)**: Documentación de Tailwind CSS
