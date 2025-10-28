const jwt = require('jsonwebtoken');

/**
 * Genera un token JWT para un usuario
 * @param {Object} user - Objeto usuario
 * @param {string} user._id - ID del usuario
 * @param {string} user.email - Email del usuario
 * @param {string} user.role - Rol del usuario
 * @returns {string} - Token JWT
 */
const generateToken = (user) => {
  try {
    const payload = {
      id: user._id,
      email: user.email,
      role: user.role
    };
    
    const options = {
      expiresIn: process.env.JWT_EXPIRES_IN || '24h',
      issuer: 'ecommerce-api'
    };
    
    return jwt.sign(payload, process.env.JWT_SECRET, options);
  } catch (error) {
    throw new Error('Error al generar el token: ' + error.message);
  }
};

/**
 * Verifica y decodifica un token JWT
 * @param {string} token - Token JWT
 * @returns {Object} - Payload decodificado
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('El token ha expirado');
    } else if (error.name === 'JsonWebTokenError') {
      throw new Error('Token inválido');
    } else {
      throw new Error('Error al verificar el token: ' + error.message);
    }
  }
};

/**
 * Extrae el token del header Authorization
 * @param {string} authHeader - Header Authorization
 * @returns {string|null} - Token extraído o null
 */
const extractTokenFromHeader = (authHeader) => {
  if (!authHeader) return null;
  
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return null;
  }
  
  return parts[1];
};

/**
 * Extrae el token de una cookie
 * @param {Object} cookies - Objeto de cookies
 * @param {string} cookieName - Nombre de la cookie (default: 'jwt')
 * @returns {string|null} - Token extraído o null
 */
const extractTokenFromCookie = (cookies, cookieName = 'jwt') => {
  return cookies && cookies[cookieName] ? cookies[cookieName] : null;
};

module.exports = {
  generateToken,
  verifyToken,
  extractTokenFromHeader,
  extractTokenFromCookie
};
