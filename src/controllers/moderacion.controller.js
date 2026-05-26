const asyncHandler = require('../utils/async-handler');
const Moderacion = require('../models/moderacion.model');

const listarPendientes = asyncHandler(async (req, res) => {
  const [resumen, pendientes] = await Promise.all([
    Moderacion.obtenerResumen(),
    Moderacion.listarPendientes()
  ]);

  res.json({ resumen, pendientes });
});

module.exports = { listarPendientes };
