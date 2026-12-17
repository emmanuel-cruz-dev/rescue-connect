# 🐾 Rescue Connect - Backend API

<div align="center">

![Status](https://img.shields.io/badge/Status-Production_Ready-green)
![Node.js](https://img.shields.io/badge/Node.js-18+-brightgreen?logo=node.js)
![Express](https://img.shields.io/badge/Express-5.x-black?logo=express)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?logo=typescript)
![MongoDB](https://img.shields.io/badge/MongoDB-7.x-47A248?logo=mongodb&logoColor=white)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4.8-010101?logo=socket.io)
![Swagger](https://img.shields.io/badge/API_Docs-Swagger-85EA2D?logo=swagger)

</div>

API REST y servidor WebSocket desarrollados con Node.js, Express, TypeScript, MongoDB y Socket.IO para la gestión de adopción de mascotas.

> **Nota**: Este es el backend de Rescue Connect. El proyecto completo es un monorepo que incluye tanto el [frontend](../frontend) como el backend. Para instrucciones generales del proyecto, consulta el [README principal](../README.md).

## 📋 Tabla de Contenidos

- [Descripción General](#-descripción-general)
- [Tecnologías](#-tecnologías)
- [Arquitectura](#-arquitectura)
- [Características Principales](#-características-principales)
- [Instalación](#-instalación)
- [Configuración](#-configuración)
- [Scripts Disponibles](#-scripts-disponibles)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [API Endpoints](#-api-endpoints)
- [Notificaciones en Tiempo Real (Socket.IO)](#-notificaciones-en-tiempo-real-socketio)
- [Modelos de Datos](#-modelos-de-datos)
- [Middlewares](#-middlewares)
- [Servicios](#-servicios)
- [Validación](#-validación)
- [Manejo de Errores](#-manejo-de-errores)
- [Documentación API](#-documentación-api)

---

## 🎯 Descripción General

Rescue Connect Backend es una API RESTful con soporte WebSocket que permite gestionar integralmente el proceso de adopción de mascotas:

- **Autenticación, recuperación de contraseña y autorización** con JWT
- **Gestión de mascotas** (CRUD completo, filtros y paginación)
- **Sistema de adopción** de mascotas con flujo completo de estados y métricas mensuales
- **Notificaciones en tiempo real** con Socket.IO autenticado por JWT y persistencia en MongoDB
- **Notificaciones por email** con plantillas MJML y Nodemailer (con preferencia configurable por usuario)
- **Gestión de imágenes** con Cloudinary y Multer
- **Administración de usuarios** y dashboard de estadísticas para administradores

---

## 🛠 Tecnologías

### Core

- **Node.js** - Entorno de ejecución
- **Express 5.x** - Framework web
- **TypeScript 5.9** - Tipado estático
- **MongoDB** - Base de datos NoSQL
- **Mongoose 9.x** - ODM para MongoDB

### Tiempo Real y Email

- **Socket.IO 4.8** - Comunicación bidireccional en tiempo real
- **Nodemailer 8.x** - Envío de correos electrónicos transaccionales
- **MJML 4.x** - Plantillas de correo HTML responsivas

### Autenticación y Seguridad

- **jsonwebtoken** - Generación y verificación de tokens JWT
- **bcryptjs** - Hash de contraseñas
- **cors** - Control de orígenes cruzados

### Validación y Documentación

- **Zod 4.x** - Validación de esquemas con TypeScript
- **@asteasolutions/zod-to-openapi** - Generación de documentación OpenAPI
- **Swagger UI Express** - Interfaz de documentación interactiva

### Almacenamiento

- **Cloudinary** - Almacenamiento y gestión de imágenes
- **Multer** - Manejo de archivos `multipart/form-data`

### Desarrollo

- **ts-node-dev** - Desarrollo con hot-reload
- **pnpm** - Gestor de paquetes

---

## 🏗 Arquitectura

El proyecto sigue una **arquitectura en capas** (Layered Architecture) con separación clara de responsabilidades:

```text
┌───────────────────────────────────────────────────────────┐
│         Routes Layer & Socket.IO Server                   │  ← Endpoints REST y eventos WebSocket
├───────────────────────────────────────────────────────────┤
│      Middlewares Layer (REST & Socket Handshake)          │  ← Validación Zod, JWT Auth, RBAC, Multer
├───────────────────────────────────────────────────────────┤
│      Controllers Layer                                    │  ← Lógica de control HTTP
├───────────────────────────────────────────────────────────┤
│        Models Layer                                       │  ← Lógica de negocio y consultas
├───────────────────────────────────────────────────────────┤
│       Services Layer                                      │  ← SocketService, NotificationService, EmailService, CloudinaryService
├───────────────────────────────────────────────────────────┤
│      Schemas Layer                                        │  ← Esquemas y modelos Mongoose
└───────────────────────────────────────────────────────────┘
```

### Patrones Utilizados

- **Singleton Pattern**: Utilizado en modelos, controladores y servicios (`SocketService`, `NotificationService`, `EmailService`, `CloudinaryService`)
- **Middleware Pattern**: Para autenticación HTTP/WebSocket, autorización por roles, validación Zod y manejo centralizado de errores
- **Repository Pattern**: Los módulos en `src/models/` encapsulan el acceso a los esquemas de Mongoose

---

## ✨ Características Principales

### 🔐 Sistema de Autenticación y Perfil

- Registro y login con generación de token JWT
- Recuperación y restablecimiento de contraseña mediante token temporal por email
- Actualización de perfil (incluyendo preferencia `emailNotifications`)
- Cambio de contraseña verificando la actual y eliminación de cuenta (limpiando mascotas, solicitudes y notificaciones asociadas)
- Control de acceso basado en roles (`admin` / `user`)

### 🐕 Gestión de Mascotas y 📸 Imágenes

- CRUD completo de mascotas (`perro` / `gato`) con filtros y paginación
- Subida múltiple de imágenes (hasta 5 por mascota, máx. 5MB, formatos JPG/PNG/WEBP)
- Optimización automática y eliminación individual en Cloudinary

### 👥 Sistema de Solicitudes de Adopción

- Creación de solicitudes por usuarios autenticados (validando duplicados pendientes y estado de adopción)
- Estados: pendiente, aprobada, rechazada, cancelada
- Aprobación marca automáticamente la mascota como adoptada y rechaza las demás solicitudes pendientes
- Estadísticas mensuales de adopciones y métricas globales de dashboard para administradores

### 🔔 Sistema de Notificaciones (In-App + Tiempo Real + Email)

- Persistencia de notificaciones en MongoDB con paginación y conteo de no leídas
- Emisión instantánea mediante **Socket.IO** a la sala privada de cada usuario
- Notificación automática a todos los admins activos cuando se crea una solicitud
- Notificación al usuario solicitante ante cambios de estado, incluyendo las solicitudes rechazadas automáticamente al aprobarse otra para la misma mascota
- Envío de correo electrónico con plantilla MJML

---

## 📦 Instalación

### Requisitos Previos

- Node.js >= 18.x
- MongoDB >= 5.x (local o MongoDB Atlas)
- pnpm >= 10.x (recomendado) o npm

### Pasos de Instalación

1. **Clonar el repositorio**

```bash
git clone https://github.com/emmanuel-cruz-dev/rescue-connect.git
cd rescue-connect/backend
```

2. **Instalar dependencias**

```bash
pnpm install
```

3. **Configurar variables de entorno**

```bash
cp .env.example .env
```

4. **Editar el archivo `.env`** con tus credenciales

5. **Iniciar el servidor de desarrollo**

```bash
pnpm dev
```

---

## ⚙️ Configuración

### Variables de Entorno (`.env`)

```env
### MongoDB
MONGODB_URI=mongodb://localhost:27017/pets

### JWT
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRES_IN=1h

### Bcrypt
BCRYPT_ROUNDS=10

### Cloudinary
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

### Port & Environment
PORT=3000
NODE_ENV=development

### Email & CORS (Socket.IO / Enlaces en emails)
EMAIL_USER=tu@gmail.com
EMAIL_PASS=xxxx xxxx xxxx xxxx
FRONTEND_URL=http://localhost:4200
```

> **Nota sobre `FRONTEND_URL`**: Se utiliza tanto para construir los enlaces en los correos (restablecimiento de contraseña y estado de adopción) como para configurar el CORS de Socket.IO. Podés indicar múltiples orígenes separados por coma (ej: `https://rescue-connect-rs.vercel.app,http://localhost:4200`).

---

## 🚀 Scripts Disponibles

```bash
# Desarrollo con hot-reload
pnpm dev

# Compilar TypeScript a JavaScript (dist/)
pnpm build

# Ejecutar versión compilada
pnpm start
```

---

## 📁 Estructura del Proyecto

```text
backend/
├── src/
│   ├── app.ts                          # Configuración de Express y middlewares globales
│   ├── index.ts                        # Servidor HTTP, inicialización de DB y Socket.IO
│   │
│   ├── config/                         # Configuraciones
│   │   ├── cloudinary.config.ts
│   │   ├── dbClient.config.ts
│   │   └── env.ts
│   │
│   ├── controllers/                    # Controladores HTTP
│   │   ├── admin.controller.ts
│   │   ├── adoption.controller.ts
│   │   ├── auth.controller.ts
│   │   ├── index.ts
│   │   ├── notification.controller.ts
│   │   ├── pets.controller.ts
│   │   └── users.controller.ts
│   │
│   ├── docs/                           # Documentación OpenAPI / Swagger
│   │   ├── routes.swagger.ts
│   │   └── swagger.ts
│   │
│   ├── middlewares/                    # Middlewares de Express
│   │   ├── auth.middleware.ts
│   │   ├── error.middleware.ts
│   │   ├── index.ts
│   │   ├── upload.middleware.ts
│   │   └── validate.middleware.ts
│   │
│   ├── models/                         # Capa de lógica de negocio
│   │   ├── admin.model.ts
│   │   ├── adoption.model.ts
│   │   ├── auth.model.ts
│   │   ├── index.ts
│   │   ├── notification.model.ts
│   │   ├── pets.model.ts
│   │   └── user.model.ts
│   │
│   ├── routes/                         # Definición de rutas (/api/v1/*)
│   │   ├── admin.routes.ts
│   │   ├── adoption.routes.ts
│   │   ├── auth.routes.ts
│   │   ├── index.ts
│   │   ├── notification.routes.ts
│   │   ├── pets.routes.ts
│   │   └── user.routes.ts
│   │
│   ├── schemas/                        # Esquemas de Mongoose
│   │   ├── adoption.schema.ts
│   │   ├── index.ts
│   │   ├── notification.schema.ts
│   │   ├── pets.schema.ts
│   │   └── user.schema.ts
│   │
│   ├── services/                       # Servicios externos y de dominio
│   │   ├── cloudinary.service.ts
│   │   ├── email.service.ts
│   │   ├── notification.service.ts
│   │   └── socket.service.ts
│   │
│   ├── templates/                      # Plantillas de correo MJML
│   │   ├── adoptionStatus.mjml
│   │   ├── layout.mjml
│   │   └── resetPassword.mjml
│   │
│   ├── types/                          # Tipos TypeScript
│   ├── utils/                          # JWT y renderizado de plantillas
│   └── validators/                     # Validadores Zod
│
├── .env.example
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
└── README.md
```

---

## 🌐 API Endpoints

### Base URL

- **Producción**: `https://rescue-connect-kkfo.onrender.com`
- **Desarrollo**: `http://localhost:3000`
- **Healthcheck**: `GET /api/v1/health`

### Autenticación (`/api/v1/auth`)

| Método | Endpoint                 | Descripción                              | Auth | Rol        |
| ------ | ------------------------ | ---------------------------------------- | ---- | ---------- |
| POST   | `/register`              | Registrar nuevo usuario                  | No   | -          |
| POST   | `/login`                 | Iniciar sesión                           | No   | -          |
| POST   | `/forgot-password`       | Solicitar email de recuperación          | No   | -          |
| POST   | `/reset-password/:token` | Restablecer contraseña con token         | No   | -          |
| GET    | `/profile`               | Obtener perfil del usuario autenticado   | Sí   | user/admin |
| PUT    | `/profile`               | Actualizar perfil y `emailNotifications` | Sí   | user/admin |
| DELETE | `/profile`               | Eliminar cuenta propia                   | Sí   | user/admin |
| POST   | `/change-password`       | Cambiar contraseña                       | Sí   | user/admin |
| GET    | `/my-pets`               | Obtener mascotas adoptadas del usuario   | Sí   | user/admin |

### Mascotas (`/api/v1/pets`)

| Método | Endpoint                | Descripción                              | Auth | Rol   |
| ------ | ----------------------- | ---------------------------------------- | ---- | ----- |
| GET    | `/`                     | Listar mascotas con filtros y paginación | No   | -     |
| GET    | `/:id`                  | Obtener mascota por ID                   | No   | -     |
| POST   | `/`                     | Crear nueva mascota                      | Sí   | admin |
| PUT    | `/:id`                  | Actualizar mascota                       | Sí   | admin |
| DELETE | `/:id`                  | Eliminar mascota                         | Sí   | admin |
| POST   | `/:id/images`           | Subir hasta 5 imágenes                   | Sí   | admin |
| DELETE | `/:id/images/:publicId` | Eliminar imagen                          | Sí   | admin |

### Usuarios (`/api/v1/users`)

| Método | Endpoint             | Descripción                                        | Auth | Rol        |
| ------ | -------------------- | -------------------------------------------------- | ---- | ---------- |
| GET    | `/`                  | Listar usuarios con filtros y paginación           | Sí   | admin      |
| GET    | `/:id`               | Obtener usuario por ID                             | Sí   | admin      |
| POST   | `/`                  | Crear usuario                                      | Sí   | admin      |
| PUT    | `/:id`               | Actualizar usuario                                 | Sí   | admin      |
| PATCH  | `/:id/password`      | Cambiar contraseña                                 | Sí   | user/admin |
| PATCH  | `/:id/deactivate`    | Desactivar usuario (soft delete)                   | Sí   | admin      |
| PATCH  | `/:id/notifications` | Actualizar preferencia de notificaciones por email | Sí   | user/admin |
| DELETE | `/:id`               | Eliminar usuario permanentemente                   | Sí   | admin      |

### Solicitudes de Adopción (`/api/v1/adoptions`)

| Método | Endpoint                       | Descripción                              | Auth | Rol        |
| ------ | ------------------------------ | ---------------------------------------- | ---- | ---------- |
| POST   | `/pets/:petId/request`         | Crear solicitud de adopción              | Sí   | user/admin |
| GET    | `/my-requests`                 | Obtener solicitudes propias (`?status=`) | Sí   | user/admin |
| PATCH  | `/requests/:requestId/cancel`  | Cancelar solicitud propia pendiente      | Sí   | user/admin |
| GET    | `/requests`                    | Listar todas las solicitudes             | Sí   | admin      |
| GET    | `/requests/:requestId`         | Obtener solicitud por ID                 | Sí   | admin      |
| GET    | `/pets/:petId/requests`        | Obtener solicitudes de una mascota       | Sí   | admin      |
| PATCH  | `/requests/:requestId/approve` | Aprobar solicitud                        | Sí   | admin      |
| PATCH  | `/requests/:requestId/reject`  | Rechazar solicitud                       | Sí   | admin      |
| GET    | `/stats/monthly`               | Estadísticas mensuales (`?year=`)        | Sí   | admin      |

### Notificaciones (`/api/v1/notifications`)

| Método | Endpoint        | Descripción                                              | Auth | Rol        |
| ------ | --------------- | -------------------------------------------------------- | ---- | ---------- |
| GET    | `/`             | Listar notificaciones del usuario (`?page=1&limit=50`)   | Sí   | user/admin |
| GET    | `/unread-count` | Obtener conteo de notificaciones no leídas (`{ count }`) | Sí   | user/admin |
| PATCH  | `/read-all`     | Marcar todas como leídas                                 | Sí   | user/admin |
| PATCH  | `/:id/read`     | Marcar una notificación como leída                       | Sí   | user/admin |
| DELETE | `/:id`          | Eliminar una notificación                                | Sí   | user/admin |

### Administración (`/api/v1/admin`)

| Método | Endpoint     | Descripción                                  | Auth | Rol   |
| ------ | ------------ | -------------------------------------------- | ---- | ----- |
| GET    | `/dashboard` | Obtener estadísticas generales del dashboard | Sí   | admin |

---

## 🔌 Notificaciones en Tiempo Real (Socket.IO)

El servidor de **Socket.IO** corre sobre el mismo servidor HTTP en `src/index.ts` y es gestionado por `SocketService` (`src/services/socket.service.ts`).

### Conexión y Autenticación

1. El cliente debe conectarse enviando el JWT en el handshake:

```typescript
const socket = io(API_URL, {
  auth: { token: accessToken },
});
```

2. El middleware `io.use(...)` verifica el token con `JWTUtils.verifyToken`. Si es inválido o falta, rechaza la conexión.
3. Al conectarse exitosamente, el servidor une automáticamente el socket a una sala privada con el ID del usuario (`socket.join(decoded.userId)`).

### Eventos Emitidos por el Servidor

- **`new_notification`**: Enviado a la sala `userId` cada vez que `NotificationService.notify(...)` crea una notificación.

```json
{
  "_id": "67...",
  "userId": "66...",
  "type": "adoption_approved",
  "title": "¡Solicitud aprobada!",
  "message": "Tu solicitud de adopción para Max fue aprobada. ¡Felicitaciones!",
  "read": false,
  "metadata": {
    "requestId": "67...",
    "petName": "Max"
  },
  "createdAt": "2026-12-17T12:00:00.000Z",
  "updatedAt": "2026-12-17T12:00:00.000Z"
}
```

### Tipos de Notificación (`NotificationType`)

| Tipo                 | Destinatario              | Disparo                                                | ¿Envía Email?                          |
| -------------------- | ------------------------- | ------------------------------------------------------ | -------------------------------------- |
| `adoption_created`   | Todos los `admin` activos | Al crear una solicitud de adopción                     | No                                     |
| `adoption_approved`  | Usuario solicitante       | Al aprobar una solicitud                               | Sí (si `emailNotifications !== false`) |
| `adoption_rejected`  | Usuario(s) solicitante(s) | Al rechazar manualmente o por adopción de otro usuario | Sí (si `emailNotifications !== false`) |
| `adoption_cancelled` | Usuario solicitante       | Al cancelar una solicitud propia                       | Sí (si `emailNotifications !== false`) |

---

## 📊 Modelos de Datos

### Usuario (`User`)

- `firstName`, `lastName`, `email` (único), `password` (hash bcrypt, `select: false`)
- `phone?`, `address?`, `role` (`"admin" | "user"`), `isActive`
- `emailNotifications`: `boolean` (default: `true`)
- `resetPasswordToken?`, `resetPasswordExpires?`

### Mascota (`Pet`)

- `name`, `type` (`"perro" | "gato"`), `birthDate`, `gender` (`"macho" | "hembra"`), `size`, `breed`, `description?`
- `images`: array de `{ url, publicId }`
- `isSterilized`, `isVaccinated`, `adopted`, `adoptedBy?`

### Solicitud de Adopción (`AdoptionRequest`)

- `petId`, `userId`, `status` (`"pending" | "approved" | "rejected" | "cancelled"`), `message?`, `adminNotes?`, `reviewedBy?`, `reviewedAt?`

### Notificación (`Notification`)

```typescript
interface INotification {
  userId: Types.ObjectId;
  type:
    | "adoption_approved"
    | "adoption_rejected"
    | "adoption_cancelled"
    | "adoption_created";
  title: string;
  message: string;
  read: boolean;
  metadata?: {
    requestId?: string;
    petName?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

---

## 🔒 Middlewares

- **`authenticate`** (`src/middlewares/auth.middleware.ts`): Valida el header `Authorization: Bearer <token>` y asigna `req.user`.
- **`authorize(...roles)`** (`src/middlewares/auth.middleware.ts`): Verifica que `req.user.role` pertenezca a los roles permitidos.
- **`validate(schema)`** (`src/middlewares/validate.middleware.ts`): Valida `body`, `params` y `query` con Zod.
- **`upload`** (`src/middlewares/upload.middleware.ts`): Multer en memoria (máx. 5 archivos de 5MB en JPG/PNG/WEBP).
- **`errorHandler`** (`src/middlewares/error.middleware.ts`): Manejo centralizado de errores de Mongoose, Multer y lógica de negocio.

---

## 🔧 Servicios

- **`SocketService`** (`src/services/socket.service.ts`): Inicializa Socket.IO, autentica handshakes mediante JWT, gestiona salas por usuario y expone `emitToUser(userId, event, data)`.
- **`NotificationService`** (`src/services/notification.service.ts`): Persiste la notificación en MongoDB, emite `new_notification` vía Socket.IO y dispara el email de estado si corresponde.
- **`EmailService`** (`src/services/email.service.ts`): Renderiza plantillas MJML (`resetPassword`, `adoptionStatus`) y envía correos mediante Nodemailer.
- **`CloudinaryService`** (`src/services/cloudinary.service.ts`): Subida, optimización (máx. 800x800, calidad y formato automáticos) y eliminación de imágenes en Cloudinary.

---

## ✅ Validación

El sistema utiliza **Zod** en `src/validators/` para validar autenticación, mascotas, usuarios y adopciones (`auth.validator.ts`, `pet.validator.ts`, `user.validator.ts`, `adoption.validator.ts`, `shared.validator.ts`).

---

## ⚠️ Manejo de Errores

Todas las respuestas de error siguen un formato uniforme:

```json
{
  "status": "error",
  "message": "Descripción del error",
  "errors": [
    {
      "field": "email",
      "message": "Email inválido"
    }
  ]
}
```

---

## 📖 Documentación API

La documentación interactiva de Swagger UI está disponible en:

- **Desarrollo**: `http://localhost:3000/api/v1/docs`
- **Producción**: `https://rescue-connect-kkfo.onrender.com/api/v1/docs`

---

## 🚀 Despliegue

La aplicación está desplegada en **Render**: `https://rescue-connect-kkfo.onrender.com`

Variables de entorno requeridas en producción: `MONGODB_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `BCRYPT_ROUNDS`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `PORT`, `NODE_ENV`, `EMAIL_USER`, `EMAIL_PASS`, `FRONTEND_URL`.

```bash
pnpm install && pnpm build
pnpm start
```
