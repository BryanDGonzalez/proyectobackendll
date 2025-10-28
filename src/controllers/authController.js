const User = require('../models/User');
const { generateToken } = require('../utils/jwtUtils');
const { validatePassword } = require('../utils/passwordUtils');
const { 
  sendSuccess, 
  sendError, 
  sendValidationError, 
  sendAuthError 
} = require('../utils/responseUtils');

/**
 * Registrar un nuevo usuario
 * POST /api/sessions/register
 */
const register = async (req, res) => {
  try {
    const { first_name, last_name, email, age, password } = req.body;
    
    // Primero verificamos que nos hayan enviado todos los datos necesarios
    const requiredFields = { first_name, last_name, email, age, password };
    const missingFields = Object.entries(requiredFields)
      .filter(([key, value]) => !value)
      .map(([key]) => key);
    
    if (missingFields.length > 0) {
      return sendValidationError(res, [
        `Ups! Te faltan estos campos: ${missingFields.join(', ')}`
      ]);
    }
    
    // Validar contraseña
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return sendValidationError(res, passwordValidation.errors);
    }
    
    // Verificamos si ya existe alguien con ese email
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return sendError(res, 400, 'Ya existe alguien con ese email. ¿Probaste con otro?');
    }
    
    // Todo bien, creamos el nuevo usuario
    const newUser = new User({
      first_name,
      last_name,
      email,
      age,
      password
    });
    
    await newUser.save();
    
    // Le damos un token para que pueda hacer login automáticamente
    const token = generateToken(newUser);
    
    // También guardamos el token en una cookie segura
    res.cookie('jwt', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 horas
    });
    
    // Devolvemos los datos del usuario (sin la contraseña, por seguridad)
    const userResponse = newUser.toJSON();
    
    sendSuccess(res, 201, '¡Bienvenido! Te has registrado correctamente', {
      user: userResponse,
      token
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return sendValidationError(res, errors);
    }
    
    sendError(res, 500, 'Error al registrar el usuario', error.message);
  }
};

/**
 * Iniciar sesión
 * POST /api/sessions/login
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Verificamos que nos hayan enviado email y contraseña
    if (!email || !password) {
      return sendValidationError(res, [
        'Necesitas enviar tu email y contraseña para hacer login'
      ]);
    }
    
    // Buscamos al usuario por su email
    const user = await User.findOne({ email });
    if (!user) {
      return sendAuthError(res, 'No encontramos a nadie con ese email. ¿Estás seguro de que es correcto?');
    }
    
    // Verificamos que la contraseña sea correcta
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return sendAuthError(res, 'La contraseña no es correcta. ¿La escribiste bien?');
    }
    
    // ¡Perfecto! Le damos un token para que pueda acceder a las rutas protegidas
    const token = generateToken(user);
    
    // También guardamos el token en una cookie segura
    res.cookie('jwt', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 horas
    });
    
    // Devolvemos los datos del usuario (sin la contraseña, por seguridad)
    const userResponse = user.toJSON();
    
    sendSuccess(res, 200, '¡Bienvenido de vuelta! Has iniciado sesión correctamente', {
      user: userResponse,
      token
    });
  } catch (error) {
    sendError(res, 500, 'Error al iniciar sesión', error.message);
  }
};

/**
 * Cerrar sesión
 * POST /api/sessions/logout
 */
const logout = (req, res) => {
  try {
    // Limpiamos la cookie que guardaba el token
    res.clearCookie('jwt');
    
    sendSuccess(res, 200, '¡Hasta luego! Has cerrado sesión correctamente');
  } catch (error) {
    sendError(res, 500, 'Ups, hubo un problema al cerrar sesión', error.message);
  }
};

/**
 * Obtener usuario actual
 * GET /api/sessions/current
 */
const getCurrentUser = (req, res) => {
  try {
    const user = req.user;
    
    sendSuccess(res, 200, 'Aquí tienes tu información de usuario', user);
  } catch (error) {
    sendError(res, 500, 'Ups, no pudimos obtener tu información', error.message);
  }
};

/**
 * Cambiar contraseña
 * PUT /api/sessions/change-password
 */
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user._id;
    
    // Verificamos que nos hayan enviado ambas contraseñas
    if (!currentPassword || !newPassword) {
      return sendValidationError(res, [
        'Necesitas enviar tu contraseña actual y la nueva contraseña'
      ]);
    }
    
    // Buscamos al usuario
    const user = await User.findById(userId);
    if (!user) {
      return sendError(res, 404, 'No encontramos tu usuario. ¿Estás logueado?');
    }
    
    // Verificamos que la contraseña actual sea correcta
    const isCurrentPasswordValid = await user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return sendAuthError(res, 'Tu contraseña actual no es correcta. ¿La escribiste bien?');
    }
    
    // Validamos que la nueva contraseña sea segura
    const passwordValidation = validatePassword(newPassword);
    if (!passwordValidation.isValid) {
      return sendValidationError(res, passwordValidation.errors);
    }
    
    // Actualizamos la contraseña (se encripta automáticamente)
    user.password = newPassword;
    await user.save();
    
    sendSuccess(res, 200, '¡Perfecto! Tu contraseña ha sido cambiada correctamente');
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return sendValidationError(res, errors);
    }
    
    sendError(res, 500, 'Ups, hubo un problema al cambiar la contraseña', error.message);
  }
};

/**
 * Refrescar token
 * POST /api/sessions/refresh
 */
const refreshToken = (req, res) => {
  try {
    const user = req.user;
    
    // Generamos un nuevo token para el usuario
    const newToken = generateToken(user);
    
    // Actualizamos la cookie con el nuevo token
    res.cookie('jwt', newToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 24 * 60 * 60 * 1000 // 24 horas
    });
    
    sendSuccess(res, 200, '¡Listo! Tu token ha sido renovado', {
      token: newToken
    });
  } catch (error) {
    sendError(res, 500, 'Ups, no pudimos renovar tu token', error.message);
  }
};

module.exports = {
  register,
  login,
  logout,
  getCurrentUser,
  changePassword,
  refreshToken
};
