const User = require('../models/User');
const { 
  sendSuccess, 
  sendError, 
  sendValidationError, 
  sendNotFoundError 
} = require('../utils/responseUtils');

/**
 * Crear un nuevo usuario
 * POST /api/users
 */
const createUser = async (req, res) => {
  try {
    const { first_name, last_name, email, age, password, role } = req.body;
    
    // Verificar si el usuario ya existe
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return sendError(res, 400, 'El email ya está registrado');
    }
    
    // Crear nuevo usuario
    const newUser = new User({
      first_name,
      last_name,
      email,
      age,
      password,
      role: role || 'user'
    });
    
    await newUser.save();
    
    // Retornar usuario sin contraseña
    const userResponse = newUser.toJSON();
    
    sendSuccess(res, 201, 'Usuario creado exitosamente', userResponse);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return sendValidationError(res, errors);
    }
    
    sendError(res, 500, 'Error al crear el usuario', error.message);
  }
};

/**
 * Obtener todos los usuarios
 * GET /api/users
 */
const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, role } = req.query;
    const skip = (page - 1) * limit;
    
    // Construir filtros
    const filters = {};
    if (role) {
      filters.role = role;
    }
    
    // Obtener usuarios con paginación
    const users = await User.find(filters)
      .select('-password')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });
    
    // Contar total de usuarios
    const total = await User.countDocuments(filters);
    
    const response = {
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
    
    sendSuccess(res, 200, 'Usuarios obtenidos exitosamente', response);
  } catch (error) {
    sendError(res, 500, 'Error al obtener los usuarios', error.message);
  }
};

/**
 * Obtener un usuario por ID
 * GET /api/users/:id
 */
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findById(id).select('-password');
    
    if (!user) {
      return sendNotFoundError(res, 'Usuario no encontrado');
    }
    
    sendSuccess(res, 200, 'Usuario obtenido exitosamente', user);
  } catch (error) {
    if (error.name === 'CastError') {
      return sendError(res, 400, 'ID de usuario inválido');
    }
    
    sendError(res, 500, 'Error al obtener el usuario', error.message);
  }
};

/**
 * Actualizar un usuario
 * PUT /api/users/:id
 */
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { first_name, last_name, email, age, role } = req.body;
    
    // Verificar si el usuario existe
    const user = await User.findById(id);
    if (!user) {
      return sendNotFoundError(res, 'Usuario no encontrado');
    }
    
    // Verificar si el email ya está en uso por otro usuario
    if (email && email !== user.email) {
      const existingUser = await User.findOne({ email, _id: { $ne: id } });
      if (existingUser) {
        return sendError(res, 400, 'El email ya está en uso por otro usuario');
      }
    }
    
    // Actualizar campos
    const updateData = {};
    if (first_name !== undefined) updateData.first_name = first_name;
    if (last_name !== undefined) updateData.last_name = last_name;
    if (email !== undefined) updateData.email = email;
    if (age !== undefined) updateData.age = age;
    if (role !== undefined) updateData.role = role;
    
    const updatedUser = await User.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');
    
    sendSuccess(res, 200, 'Usuario actualizado exitosamente', updatedUser);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return sendValidationError(res, errors);
    }
    
    if (error.name === 'CastError') {
      return sendError(res, 400, 'ID de usuario inválido');
    }
    
    sendError(res, 500, 'Error al actualizar el usuario', error.message);
  }
};

/**
 * Eliminar un usuario
 * DELETE /api/users/:id
 */
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    
    const user = await User.findById(id);
    if (!user) {
      return sendNotFoundError(res, 'Usuario no encontrado');
    }
    
    await User.findByIdAndDelete(id);
    
    sendSuccess(res, 200, 'Usuario eliminado exitosamente');
  } catch (error) {
    if (error.name === 'CastError') {
      return sendError(res, 400, 'ID de usuario inválido');
    }
    
    sendError(res, 500, 'Error al eliminar el usuario', error.message);
  }
};

/**
 * Obtener perfil del usuario autenticado
 * GET /api/users/profile
 */
const getProfile = async (req, res) => {
  try {
    const user = req.user;
    sendSuccess(res, 200, 'Perfil obtenido exitosamente', user);
  } catch (error) {
    sendError(res, 500, 'Error al obtener el perfil', error.message);
  }
};

/**
 * Actualizar perfil del usuario autenticado
 * PUT /api/users/profile
 */
const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id;
    const { first_name, last_name, age } = req.body;
    
    const updateData = {};
    if (first_name !== undefined) updateData.first_name = first_name;
    if (last_name !== undefined) updateData.last_name = last_name;
    if (age !== undefined) updateData.age = age;
    
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      updateData,
      { new: true, runValidators: true }
    ).select('-password');
    
    sendSuccess(res, 200, 'Perfil actualizado exitosamente', updatedUser);
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return sendValidationError(res, errors);
    }
    
    sendError(res, 500, 'Error al actualizar el perfil', error.message);
  }
};

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  getProfile,
  updateProfile
};
