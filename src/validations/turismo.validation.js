const { createError } = require('../utils/http-error');
const { normalizarTexto } = require('../utils/helpers');

const CATEGORIAS_EMPRENDIMIENTO = [
  'hospedaje',
  'gastronomia',
  'artesanias',
  'guia_turistica',
  'transporte',
  'finca_agroturistica',
  'otro'
];

const TIPOS_ATRACTIVO = ['natural', 'cultural', 'gastronomico', 'aventura', 'otro'];
const ESTADOS = ['pendiente', 'aprobado', 'rechazado'];

function validarRequeridos(body, campos) {
  const faltantes = campos.filter((campo) => !normalizarTexto(body[campo]));
  if (faltantes.length > 0) {
    throw createError(400, 'Faltan campos requeridos', { campos: faltantes });
  }
}

function validarLongitud(campo, valor, max) {
  const texto = normalizarTexto(valor);
  if (texto && texto.length > max) {
    throw createError(400, `El campo ${campo} supera el máximo de ${max} caracteres`);
  }
}

function validarCategoria(categoria) {
  if (!CATEGORIAS_EMPRENDIMIENTO.includes(categoria)) {
    throw createError(400, 'Categoría de emprendimiento no válida', {
      permitidas: CATEGORIAS_EMPRENDIMIENTO
    });
  }
}

function validarTipoAtractivo(tipo) {
  if (!TIPOS_ATRACTIVO.includes(tipo)) {
    throw createError(400, 'Tipo de atractivo no válido', { permitidos: TIPOS_ATRACTIVO });
  }
}

function validarUuid(id) {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(id)) {
    throw createError(400, 'Identificador no válido');
  }
}

function validarEmprendimiento(body, parcial = false) {
  if (!parcial) validarRequeridos(body, ['nombre', 'descripcion', 'categoria', 'ubicacion']);

  const payload = {
    nombre: normalizarTexto(body.nombre),
    descripcion: normalizarTexto(body.descripcion),
    categoria: normalizarTexto(body.categoria),
    ubicacion: normalizarTexto(body.ubicacion),
    contacto: normalizarTexto(body.contacto),
    horarios: normalizarTexto(body.horarios)
  };

  if (payload.categoria) validarCategoria(payload.categoria);

  validarLongitud('nombre', payload.nombre, 150);
  validarLongitud('categoria', payload.categoria, 50);
  validarLongitud('ubicacion', payload.ubicacion, 200);
  validarLongitud('contacto', payload.contacto, 100);
  validarLongitud('horarios', payload.horarios, 200);

  if (parcial) {
    Object.keys(payload).forEach((key) => payload[key] === null && delete payload[key]);
  }

  return payload;
}

function validarAtractivo(body, parcial = false) {
  if (!parcial) validarRequeridos(body, ['nombre', 'descripcion', 'tipo', 'ubicacion']);

  const payload = {
    nombre: normalizarTexto(body.nombre),
    descripcion: normalizarTexto(body.descripcion),
    tipo: normalizarTexto(body.tipo),
    ubicacion: normalizarTexto(body.ubicacion),
    recomendaciones: normalizarTexto(body.recomendaciones)
  };

  if (payload.tipo) validarTipoAtractivo(payload.tipo);

  validarLongitud('nombre', payload.nombre, 150);
  validarLongitud('tipo', payload.tipo, 50);
  validarLongitud('ubicacion', payload.ubicacion, 200);

  if (parcial) {
    Object.keys(payload).forEach((key) => payload[key] === null && delete payload[key]);
  }

  return payload;
}

module.exports = {
  CATEGORIAS_EMPRENDIMIENTO,
  TIPOS_ATRACTIVO,
  ESTADOS,
  validarEmprendimiento,
  validarAtractivo,
  validarUuid
};
