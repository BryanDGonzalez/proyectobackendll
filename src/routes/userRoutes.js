const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { 
  authenticateJWT, 
  requireAdmin, 
  requireOwnershipOrAdmin 
} = require('../middleware/auth');

// Rutas públicas (no requieren autenticación)
router.post('/', userController.createUser); // Crear usuario

// Rutas protegidas (requieren autenticación)
router.get('/', authenticateJWT, requireAdmin, userController.getAllUsers); // Listar usuarios (solo admin)
router.get('/profile', authenticateJWT, userController.getProfile); // Obtener perfil propio
router.put('/profile', authenticateJWT, userController.updateProfile); // Actualizar perfil propio

// Rutas protegidas con validación de propiedad o admin
router.get('/:id', authenticateJWT, requireOwnershipOrAdmin(), userController.getUserById); // Obtener usuario por ID
router.put('/:id', authenticateJWT, requireOwnershipOrAdmin(), userController.updateUser); // Actualizar usuario
router.delete('/:id', authenticateJWT, requireAdmin, userController.deleteUser); // Eliminar usuario (solo admin)

module.exports = router;
