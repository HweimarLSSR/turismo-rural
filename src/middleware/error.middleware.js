const multer = require('multer');
const { HttpError } = require('../utils/http-error');

function notFound(req, res, next) {
  next(new HttpError(404, `Ruta no encontrada: ${req.method} ${req.originalUrl}`));
}

function errorHandler(error, req, res, next) {
  if (error instanceof multer.MulterError) {
    const message = error.code === 'LIMIT_FILE_SIZE'
      ? 'La imagen supera el tamaño máximo permitido de 5MB'
      : error.message;
    return res.status(400).json({ error: message });
  }

  const statusCode = error.statusCode || 500;
  const response = {
    error: statusCode === 500 ? 'Error interno del servidor' : error.message
  };

  if (error.details) response.detalles = error.details;
  if (process.env.NODE_ENV !== 'production' && statusCode === 500) {
    response.detalles = error.message;
  }

  return res.status(statusCode).json(response);
}

module.exports = { notFound, errorHandler };
