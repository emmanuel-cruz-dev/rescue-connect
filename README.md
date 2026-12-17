# 🐾 Rescue Connect

**Plataforma web para la adopción responsable de mascotas**

<div align="center">

![Status](https://img.shields.io/badge/Status-Activo-green)
![Backend](https://img.shields.io/badge/Backend-Completo-green)
![Frontend](https://img.shields.io/badge/Frontend-Completo-green)

</div>

Rescue Connect es una aplicación full-stack que conecta a mascotas en busca de hogar con personas dispuestas a adoptarlas. El proyecto facilita todo el proceso de adopción mediante catálogo con filtros avanzados, sistema de solicitudes, notificaciones en tiempo real y por correo electrónico, panel de usuario, dashboard administrativo y autenticación segura de usuarios.

---

## 📋 Tabla de Contenidos

- [Características Principales](#-características-principales)
- [Stack Tecnológico](#-stack-tecnológico)
- [Estructura del Proyecto](#-estructura-del-proyecto)
- [Estado del Proyecto](#-estado-del-proyecto)
- [Inicio Rápido](#-inicio-rápido)
- [Documentación](#-documentación)
- [Deploys](#-deploys)
- [Autor](#-autor)

---

## ✨ Características Principales

### 🔐 Autenticación y Autorización

- Registro e inicio de sesión con JWT
- Control de acceso por roles (usuario/administrador)
- Recuperación y restablecimiento de contraseña por email
- Gestión de perfil, cambio de contraseña y eliminación de cuenta

### 🐕 Gestión de Mascotas

- Catálogo público de mascotas con filtros, búsqueda y paginación
- Información detallada de cada mascota (especie, edad, tamaño, género, raza, vacunación, esterilización)
- Galería de imágenes múltiples por mascota y favoritos de usuario
- CRUD completo de mascotas para administradores

### 📝 Sistema de Adopción

- Creación de solicitudes de adopción por usuarios autenticados
- Estados de solicitud: pendiente, aprobada, rechazada, cancelada
- Panel administrativo para aprobar/rechazar solicitudes con notas administrativas
- Al aprobar una solicitud, la mascota se marca como adoptada y las demás solicitudes pendientes se rechazan automáticamente
- Estadísticas mensuales y métricas en dashboard administrativo

### 🔔 Notificaciones en Tiempo Real y por Email

- Notificaciones instantáneas en la app con **Socket.IO** (campana interactiva en Navbar y panel Admin + toasts)
- Eventos en tiempo real para admins y solicitantes
- Correos HTML transaccionales con **Nodemailer** + **MJML**
- Preferencia configurable por usuario para activar o desactivar notificaciones por email desde **Mi Perfil**

### 📸 Gestión de Imágenes

- Subida múltiple de imágenes (hasta 5 por mascota)
- Almacenamiento y optimización automática en **Cloudinary**

### 🎨 Interfaz de Usuario Moderna

- Diseño responsivo con modo claro/oscuro
- Componentes reutilizables con PrimeNG y Tailwind CSS
- Páginas informativas (cómo adoptar, requisitos, refugios, contacto, reportes, legales)

---

## 🛠 Stack Tecnológico

### Backend

- **Runtime**: Node.js
- **Framework**: Express
- **Lenguaje**: TypeScript
- **Base de Datos**: MongoDB con Mongoose
- **Tiempo Real**: Socket.IO 4.x (con autenticación JWT en handshake)
- **Email**: Nodemailer + MJML
- **Autenticación y Seguridad**: JWT (`jsonwebtoken`) + `bcryptjs`
- **Validación**: Zod
- **Almacenamiento**: Cloudinary + Multer
- **Documentación**: Swagger UI

### Frontend

- **Framework**: Angular 21
- **Lenguaje**: TypeScript
- **Tiempo Real**: `socket.io-client`
- **UI Components**: PrimeNG + Chart.js
- **Estilos**: Tailwind CSS
- **Iconos**: Lucide Angular + PrimeIcons

---

## 📁 Estructura del Proyecto

Este es un **monorepo** que contiene tanto el backend como el frontend:

```text
rescue-connect/
├── backend/              # API REST + WebSockets con Node.js, Express y TypeScript
│   ├── src/
│   │   ├── config/       # MongoDB, Cloudinary, variables de entorno
│   │   ├── controllers/  # Controladores (auth, users, pets, adoptions, admin, notifications)
│   │   ├── docs/         # Configuración y rutas de Swagger / OpenAPI
│   │   ├── middlewares/  # Auth, roles, validación Zod, uploads, errores
│   │   ├── models/       # Lógica de negocio y acceso a datos
│   │   ├── routes/       # Definición de rutas Express (/api/v1/*)
│   │   ├── schemas/      # Esquemas Mongoose
│   │   ├── services/     # Socket.IO, notificaciones, email, Cloudinary
│   │   ├── templates/    # Plantillas MJML para correos
│   │   ├── types/        # Tipos TypeScript
│   │   ├── utils/        # Utilidades JWT y renderizado de plantillas
│   │   └── validators/   # Validadores Zod
│   └── README.md         # Documentación detallada del backend
│
├── frontend/             # Aplicación web Angular 21
│   ├── src/
│   │   └── app/
│   │       ├── core/     # Servicios, guards, interceptors, modelos y enums
│   │       ├── features/ # Home, pets, adoptions, profile, admin, auth, páginas informativas
│   │       ├── layouts/  # Main, Auth, Profile, Dashboard y Empty layouts
│   │       └── shared/   # Componentes reutilizables (Navbar, Sidebar, NotificationBell, etc.)
│   └── README.md         # Documentación detallada del frontend
│
└── README.md             # Este archivo
```

---

## 🚧 Estado del Proyecto

### Backend ✅

- **Estado**: Funcional y desplegado en Render
- **API REST y WebSockets**: Operativos (incluyendo autenticación JWT en Socket.IO y envío de emails con MJML)
- **Documentación**: Swagger disponible en `/api/v1/docs`

### Frontend ✅

- **Estado**: Funcional y desplegado en Vercel
- **Funcionalidades implementadas**:
  - ✅ Landing, catálogo de mascotas con filtros, favoritos y vistas informativas
  - ✅ Autenticación completa y recuperación de contraseña
  - ✅ Panel de usuario (Mi Perfil, Mis Solicitudes, Mis Adopciones, Mis Favoritos, Seguridad)
  - ✅ Panel administrativo (Dashboard, gestión de mascotas, usuarios y adopciones)
  - ✅ Notificaciones en tiempo real con Socket.IO (campana en Navbar y Dashboard + preferencia de email)

---

## 🚀 Inicio Rápido

### Requisitos Previos

- **Node.js** >= 18.x
- **MongoDB** >= 5.x (local o MongoDB Atlas)
- **pnpm** >= 10.x (recomendado) o npm

### 1. Clonar el Repositorio

```bash
git clone https://github.com/emmanuel-cruz-dev/rescue-connect.git
cd rescue-connect
```

### 2. Configurar y Ejecutar el Backend

```bash
cd backend

# Instalar dependencias
pnpm install

# Copiar archivo de variables de entorno
cp .env.example .env

# Editar .env con tus credenciales (MongoDB, JWT, Cloudinary, Email, FRONTEND_URL)

# Iniciar servidor de desarrollo
pnpm dev
```

El backend estará disponible en `http://localhost:3000`

**Documentación Swagger**: `http://localhost:3000/api/v1/docs`

### 3. Configurar y Ejecutar el Frontend

```bash
cd frontend

# Instalar dependencias
pnpm install

# Configurar src/environments/environment.ts (apuntando a http://localhost:3000 en desarrollo)

# Iniciar servidor de desarrollo
pnpm start
```

El frontend estará disponible en `http://localhost:4200`

---

## 📚 Documentación

Para información detallada sobre cada parte del proyecto:

- **[📖 Documentación del Backend](./backend/README.md)**: API endpoints, Socket.IO, notificaciones, modelos de datos, arquitectura, variables de entorno y más
- **[📖 Documentación del Frontend](./frontend/README.md)**: Estructura del proyecto, componentes, servicios (incluyendo `NotificationService`), guards, layouts y configuración

---

## 🌐 Deploys

- **Backend**: [https://rescue-connect-kkfo.onrender.com](https://rescue-connect-kkfo.onrender.com)
- **Frontend**: [https://rescue-connect-rs.vercel.app](https://rescue-connect-rs.vercel.app)
- **Swagger Docs**: [https://rescue-connect-kkfo.onrender.com/api/v1/docs](https://rescue-connect-kkfo.onrender.com/api/v1/docs)

---

## 👨‍💻 Autor

**Emmanuel Cruz**

- GitHub: [@emmanuel-cruz-dev](https://github.com/emmanuel-cruz-dev)
- Proyecto: [Rescue Connect](https://github.com/emmanuel-cruz-dev/rescue-connect)
