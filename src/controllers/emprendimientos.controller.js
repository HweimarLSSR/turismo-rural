const asyncHandler = require('../utils/async-handler');
const { createError } = require('../utils/http-error');
const Emprendimiento = require('../models/emprendimiento.model');
const {
  validarEmprendimiento,
  validarUuid
} = require('../validations/turismo.validation');
const {
  construirFotoUrl,
  getUsuarioId,
  getUsuarioNombre
} = require('../utils/helpers');

const listarPublicos = asyncHandler(async (req, res) => {
  const resultado = await Emprendimiento.listarPublicos(req.query);
  res.json(resultado);
});

const obtenerDetallePublico = asyncHandler(async (req, res) => {
  validarUuid(req.params.id);
  const emprendimiento = await Emprendimiento.buscarPublicoPorId(req.params.id);
  if (!emprendimiento) {
    throw createError(404, 'Emprendimiento no encontrado o no aprobado');
  }
  res.json(emprendimiento);
});

const listarMisEmprendimientos = asyncHandler(async (req, res) => {
  const propietarioId = getUsuarioId(req.usuario);
  if (!propietarioId) throw createError(400, 'El token no contiene userId');

  const emprendimientos = await Emprendimiento.listarPorPropietario(propietarioId);
  res.json(emprendimientos);
});

const crear = asyncHandler(async (req, res) => {
  const propietarioId = getUsuarioId(req.usuario);
  const propietarioNombre = getUsuarioNombre(req.usuario);

  if (!propietarioId) throw createError(400, 'El token no contiene userId');

  const payload = validarEmprendimiento(req.body);
  const emprendimiento = await Emprendimiento.crear({
    ...payload,
    foto_url: construirFotoUrl(req.file),
    propietario_id: propietarioId,
    propietario_nombre: propietarioNombre
  });

  res.status(201).json({
    mensaje: 'Emprendimiento enviado para revisión',
    emprendimiento
  });
});

const actualizar = asyncHandler(async (req, res) => {
  validarUuid(req.params.id);
  const existente = await Emprendimiento.buscarPorId(req.params.id);
  if (!existente) throw createError(404, 'Emprendimiento no encontrado');

  const usuarioId = getUsuarioId(req.usuario);
  const esAdmin = req.usuario?.rol === 'admin';
  const esPropietario = existente.propietario_id === usuarioId;

  if (!esPropietario && !esAdmin) {
    throw createError(403, 'Solo el propietario o un administrador puede editar este emprendimiento');
  }

  const payload = validarEmprendimiento(req.body, true);
  if (req.file) payload.foto_url = construirFotoUrl(req.file);

  if (Object.keys(payload).length === 0) {
    throw createError(400, 'No hay campos para actualizar');
  }

  const emprendimiento = await Emprendimiento.actualizar(req.params.id, payload);
  res.json({
    mensaje: 'Emprendimiento actualizado y enviado nuevamente a revisión',
    emprendimiento
  });
});

const aprobar = asyncHandler(async (req, res) => {
  validarUuid(req.params.id);
  const emprendimiento = await Emprendimiento.cambiarEstado(req.params.id, 'aprobado');
  if (!emprendimiento) throw createError(404, 'Emprendimiento no encontrado');

  res.json({ mensaje: 'Emprendimiento aprobado', emprendimiento });
});

const rechazar = asyncHandler(async (req, res) => {
  validarUuid(req.params.id);
  const emprendimiento = await Emprendimiento.cambiarEstado(req.params.id, 'rechazado');
  if (!emprendimiento) throw createError(404, 'Emprendimiento no encontrado');

  res.json({ mensaje: 'Emprendimiento rechazado', emprendimiento });
});

const eliminar = asyncHandler(async (req, res) => {
  validarUuid(req.params.id);
  const emprendimiento = await Emprendimiento.eliminar(req.params.id);
  if (!emprendimiento) throw createError(404, 'Emprendimiento no encontrado');

  res.json({ mensaje: 'Emprendimiento eliminado definitivamente', emprendimiento });
});

module.exports = {
  listarPublicos,
  obtenerDetallePublico,
  listarMisEmprendimientos,
  crear,
  actualizar,
  aprobar,
  rechazar,
  eliminar
};
