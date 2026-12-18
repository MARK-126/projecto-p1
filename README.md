# Proyecto Final – Práctica Profesionalizante I

## Descripción del Proyecto

Aplicación web full-stack desarrollada con Node.js, Express, MySQL y JavaScript vanilla. Permite gestionar usuarios mediante una interfaz web de tres páginas y una API REST con operaciones CRUD completas:

- **GET**: Listar todos los usuarios
- **POST**: Crear un nuevo usuario
- **PUT**: Reemplazar todos los datos de un usuario existente
- **PATCH**: Modificar solo algunos campos de un usuario existente
- **DELETE**: Eliminar un usuario

La arquitectura separa el frontend del backend, organiza el backend en controladores y servicios, y se conecta a una base de datos MySQL ejecutada en Docker.

### Páginas

| Ruta | Contenido |
|------|-----------|
| `/` | Inicio: presentación de la aplicación y sus funcionalidades |
| `/usuarios.html` | Lista de usuarios con buscador y formulario de alta/edición |
| `/acerca.html` | Tecnologías, endpoints de la API y arquitectura |

## Tecnologías Utilizadas

### Backend
- **Node.js** - Entorno de ejecución de JavaScript
- **Express** - Framework web para Node.js
- **MySQL2** - Cliente MySQL para Node.js
- **CORS** - Middleware para habilitar CORS

### Frontend
- **HTML5** - Estructura de las páginas
- **CSS3** - Estilos y diseño responsive
- **JavaScript (ES6+)** - Lógica del cliente
- **Fetch API** - Comunicación con la API REST

### Base de Datos
- **MySQL 8.0** - Sistema de gestión de base de datos relacional
- **Docker** - Contenerización de MySQL

### Herramientas de Desarrollo
- **ESLint** - Linter para mantener código limpio
- **Docker Compose** - Orquestación de contenedores

## Estructura del Proyecto

```
projecto-p1/
├── db/
│   └── init.sql
├── src/
│   └── apps/
│       ├── backend/
│       │   ├── modules/
│       │   │   └── user/
│       │   │       ├── user.controller.js
│       │   │       └── user.service.js
│       │   └── server.js
│       └── frontend/
│           ├── pages/
│           │   ├── index.html
│           │   ├── usuarios.html
│           │   └── acerca.html
│           ├── scripts/
│           │   └── app.js
│           └── styles/
│               └── index.css
├── .env.example
├── docker-compose.yml
├── eslint.config.mjs
├── package.json
└── README.md
```

## Requisitos Previos

- [Node.js](https://nodejs.org/) v22.9 o superior
- [Docker](https://www.docker.com/) y Docker Compose
- [Git](https://git-scm.com/)

## Instalación y Configuración

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd projecto-p1
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar las variables de entorno

```bash
cp .env.example .env
```

| Variable | Valor por defecto | Descripción |
|----------|-------------------|-------------|
| `BACKEND_PORT` | `3000` | Puerto del servidor web |
| `DB_HOST` | `localhost` | Host de MySQL |
| `DB_PORT` | `3308` | Puerto de MySQL expuesto por Docker |
| `DB_USER` | `db-username` | Usuario de MySQL |
| `DB_PASSWORD` | `db-password` | Contraseña de MySQL |
| `DB_NAME` | `db` | Nombre de la base de datos |

Si no existe el archivo `.env`, el servidor usa los valores por defecto, que coinciden con `docker-compose.yml`.

### 4. Iniciar la base de datos

```bash
docker compose up -d
```

La primera vez que se levanta el contenedor, MySQL ejecuta `db/init.sql`, que crea la tabla `usuarios` y carga tres usuarios de ejemplo. Puede tardar unos segundos en estar listo.

#### Estructura de la tabla `usuarios`

| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| `id` | INT | PRIMARY KEY, AUTO_INCREMENT | Identificador único del usuario |
| `first_name` | VARCHAR(45) | NOT NULL | Nombre del usuario |
| `last_name` | VARCHAR(45) | NOT NULL | Apellido del usuario |
| `email` | VARCHAR(100) | NOT NULL, UNIQUE | Correo electrónico del usuario |
| `dni` | VARCHAR(8) | NOT NULL, UNIQUE | Documento Nacional de Identidad (7 u 8 dígitos) |

### 5. Iniciar el servidor

```bash
npm start
```

La aplicación queda disponible en `http://localhost:3000`.

## Uso de la Aplicación

### Interfaz Web

En `http://localhost:3000/usuarios.html` se puede:

1. **Ver la lista de usuarios** - Se carga automáticamente al abrir la página
2. **Buscar usuarios** - Filtra por nombre, email o DNI mientras se escribe
3. **Crear un usuario** - Completando el formulario con nombre, apellido, email y DNI
4. **Editar un usuario** - Con el botón "Editar" de cada tarjeta
5. **Eliminar un usuario** - Con el botón "Eliminar" (pide confirmación)

### API REST Endpoints

| Método | Endpoint | Descripción | Body |
|--------|----------|-------------|------|
| GET | `/usuarios` | Obtener todos los usuarios | - |
| POST | `/usuarios` | Crear un nuevo usuario | `{ first_name, last_name, email, dni }` |
| PUT | `/usuarios/:id` | Reemplazar todos los datos de un usuario | `{ first_name, last_name, email, dni }` |
| PATCH | `/usuarios/:id` | Modificar solo los campos enviados | Uno o más de `{ first_name, last_name, email, dni }` |
| DELETE | `/usuarios/:id` | Eliminar un usuario | - |

### Códigos de respuesta

| Código | Cuándo |
|--------|--------|
| `200` | Consulta, actualización o eliminación correcta |
| `201` | Usuario creado |
| `400` | Datos inválidos (campos vacíos, email o DNI con formato incorrecto, ID inválido) |
| `404` | El usuario no existe |
| `409` | Ya existe un usuario con ese email o DNI |
| `500` | Error interno del servidor |

### Ejemplos de Uso con cURL

**Listar usuarios:**
```bash
curl http://localhost:3000/usuarios
```

**Crear un usuario:**
```bash
curl -X POST http://localhost:3000/usuarios \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Juan",
    "last_name": "Pérez",
    "email": "juan@example.com",
    "dni": "12345678"
  }'
```

**Actualizar un usuario:**
```bash
curl -X PUT http://localhost:3000/usuarios/1 \
  -H "Content-Type: application/json" \
  -d '{
    "first_name": "Juan",
    "last_name": "García",
    "email": "juan.garcia@example.com",
    "dni": "12345678"
  }'
```

**Modificar solo el email de un usuario:**
```bash
curl -X PATCH http://localhost:3000/usuarios/1 \
  -H "Content-Type: application/json" \
  -d '{ "email": "juan.nuevo@example.com" }'
```

**Eliminar un usuario:**
```bash
curl -X DELETE http://localhost:3000/usuarios/1
```

## Scripts Disponibles

- `npm start` - Inicia el servidor en modo watch (se reinicia automáticamente al detectar cambios)
- `npm run lint` - Revisa el código con ESLint

## Características Destacadas

### Backend
- Arquitectura en capas (Controlador → Servicio → Base de datos)
- Validación de datos en el servidor y códigos HTTP adecuados (400, 404, 409, 500)
- Consultas parametrizadas (protección contra inyección SQL)
- Configuración por variables de entorno
- Verificación de conexión a la base de datos antes de iniciar

### Frontend
- Tres páginas con navegación compartida
- Diseño responsive
- Buscador de usuarios en tiempo real
- Validación del formulario antes de enviar
- Mensajes de éxito y de error con el motivo informado por el servidor
- Renderizado seguro con `textContent` (sin inyección de HTML)
- Confirmación antes de eliminar

### Base de Datos
- Configuración con Docker Compose
- Creación automática de la tabla con `db/init.sql`
- Datos persistentes
- Pool de conexiones

## Comandos Útiles

**Ver logs de MySQL:**
```bash
docker compose logs -f db
```

**Detener la base de datos:**
```bash
docker compose down
```

**Conectar a MySQL:**
```bash
docker compose exec db mysql -udb-username -pdb-password db
```

**Volver a crear la base desde cero** (borra todos los datos):
```bash
docker compose down
rm -rf .docker/mysql/data
docker compose up -d
```

## Solución de Problemas

### Error de conexión a MySQL

1. Verificá que Docker esté corriendo
2. Verificá que el contenedor esté activo: `docker compose ps`
3. Verificá que el puerto 3308 no esté ocupado
4. Verificá que los valores del `.env` coincidan con `docker-compose.yml`
5. Si acabás de levantar el contenedor por primera vez, esperá unos segundos a que MySQL termine de inicializarse

### El servidor no inicia

1. Verificá que el puerto 3000 esté disponible
2. Asegurate de haber instalado las dependencias: `npm install`
3. Verificá la versión de Node.js: `node -v` (se necesita 22.9 o superior)

### Error "Table doesn't exist"

`db/init.sql` solo se ejecuta cuando la carpeta `.docker/mysql/data` está vacía. Si la base se creó antes de agregar ese archivo, recreala con los pasos de "Volver a crear la base desde cero".
