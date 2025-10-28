# Ecommerce Backend - Sistema de Autenticación

Backend para proyecto de ecommerce con sistema de autenticación completo.

## 🚀 Funcionalidades

- Registro y login de usuarios
- Gestión de usuarios (CRUD)
- Autenticación con JWT
- Roles de usuario (user, admin, premium)
- Contraseñas encriptadas con bcrypt

## 🛠️ Tecnologías

- Node.js + Express.js
- MongoDB + Mongoose
- JWT + Passport.js
- bcrypt para contraseñas

##  Estructura del Proyecto

```
PrimerProyectoBackendll/
├── src/
│   ├── config/
│   │   ├── database.js      # Configuración de MongoDB
│   │   └── passport.js      # Estrategias de Passport
│   ├── controllers/
│   │   ├── authController.js    # Controladores de autenticación
│   │   └── userController.js    # Controladores de usuarios
│   ├── middleware/
│   │   └── auth.js          # Middleware de autenticación
│   ├── models/
│   │   └── User.js          # Modelo de Usuario
│   ├── routes/
│   │   ├── sessionRoutes.js # Rutas de sesiones
│   │   └── userRoutes.js     # Rutas de usuarios
│   ├── utils/
│   │   ├── jwtUtils.js       # Utilidades JWT
│   │   ├── passwordUtils.js  # Utilidades de contraseñas
│   │   └── responseUtils.js  # Utilidades de respuesta
│   └── app.js               # Configuración de Express
├── config.env               # Variables de entorno
├── package.json             # Dependencias del proyecto
├── server.js               # Punto de entrada
├── POSTMAN_TESTING.md      # Guía de testing
└── README.md               # Este archivo
```

## 📦 Instalación

1. **Instalar dependencias**
```bash
npm install
```

2. **Configurar variables de entorno**
Crea un archivo `.env`:
```env
MONGODB_URI=mongodb://localhost:27017/ecommerce
JWT_SECRET=tu_clave_secreta_muy_segura_aqui
JWT_EXPIRES_IN=24h
PORT=8080
NODE_ENV=development
```

3. **Ejecutar servidor**
```bash
npm run dev
```

El servidor estará disponible en `http://localhost:8080`

## 📚 API Endpoints

### Autenticación
- `POST /api/sessions/register` - Registro
- `POST /api/sessions/login` - Login
- `POST /api/sessions/logout` - Logout
- `GET /api/sessions/current` - Usuario actual
- `PUT /api/sessions/change-password` - Cambiar contraseña

### Usuarios
- `POST /api/users` - Crear usuario
- `GET /api/users` - Listar usuarios (admin)
- `GET /api/users/:id` - Obtener usuario
- `PUT /api/users/:id` - Actualizar usuario
- `DELETE /api/users/:id` - Eliminar usuario (admin)
- `GET /api/users/profile` - Mi perfil
- `PUT /api/users/profile` - Actualizar perfil

## 🧪 Testing

Para probar la API, consulta el archivo `POSTMAN_TESTING.md` con ejemplos detallados.

## 🔒 Seguridad

- Contraseñas encriptadas con bcrypt
- Tokens JWT con expiración
- Validación de datos
- CORS configurado
- Middleware de autenticación


