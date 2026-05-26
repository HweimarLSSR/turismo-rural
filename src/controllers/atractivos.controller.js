const asyncHandler = require('../utils/async-handler');
const { createError } = require('../utils/http-error');
const Atractivo = require('../models/atractivo.model');
const { validarAtractivo, validarUuid } = require('../validations/turismo.validation');
const {
  construirFotoUrl,
  getUsuarioId,
  getUsuarioNombre
} = require('../utils/helpers');

const listarPublicos = asyncHandler(async (req, res) => {
  const resultado = await Atractivo.listarPublicos(req.query);
  res.json(resultado);
});

const obtenerDetallePublico = asyncHandler(async (req, res) => {
  validarUuid(req.params.id);
  const atractivo = await Atractivo.buscarPublicoPorId(req.params.id);
  if (!atractivo) throw createError(404, 'Atractivo no encontrado o no aprobado');
  res.json(atractivo);
});

const crear = asyncHandler(async (req, res) => {
  const registradoPorId = getUsuarioId(req.usuario);
  const registradoPorNombre = getUsuarioNombre(req.usuario);

  if (!registradoPorId) throw createError(400, 'El token no contiene userId');

  const payload = validarAtractivo(req.body);
  const atractivo = await Atractivo.crear({
    ...payload,
    foto_url: construirFotoUrl(req.file),
    registrado_por_id: registradoPorId,
    registrado_por_nombre: registradoPorNombre
  });

  res.status(201).json({
    mensaje: 'Atractivo enviado para revisión',
    atractivo
  });
});

const aprobar = asyncHandler(async (req, res) => {
  validarUuid(req.params.id);
  const atractivo = await Atractivo.cambiarEstado(req.params.id, 'aprobado');
  if (!atractivo) throw createError(404, 'Atractivo no encontrado');

  res.json({ mensaje: 'Atractivo aprobado', atractivo });
});

const rechazar = asyncHandler(async (req, res) => {
  validarUuid(req.params.id);
  const atractivo = await Atractivo.cambiarEstado(req.params.id, 'rechazado');
  if (!atractivo) throw createError(404, 'Atractivo no encontrado');

  res.json({ mensaje: 'Atractivo rechazado', atractivo });
});

module.exports = {
  listarPublicos,
  obtenerDetallePublico,
  crear,
  aprobar,
  rechazar
};
