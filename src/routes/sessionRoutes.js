const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateJWT, validateCurrentUser } = require('../middleware/auth');

// Rutas públicas (no requieren autenticación)
router.post('/register', authController.register); // Registro de usuario
router.post('/login', authController.login); // Inicio de sesión

// Rutas protegidas (requieren autenticación)
router.post('/logout', authenticateJWT, authController.logout); // Cerrar sesión
router.get('/current', validateCurrentUser, authController.getCurrentUser); // Obtener usuario actual
router.put('/change-password', authenticateJWT, authController.changePassword); // Cambiar contraseña
router.post('/refresh', authenticateJWT, authController.refreshToken); // Refrescar token

module.exports = router;
