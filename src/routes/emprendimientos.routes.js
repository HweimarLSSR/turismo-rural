const express = require('express');
const upload = require('../config/multer');
const controller = require('../controllers/emprendimientos.controller');
const {
  verificarToken,
  requiereRol,
  requiereModerador
} = require('../middleware/auth.middleware');

const router = express.Router();
const MODULO_TURISMO = 'turismo-travesias';

router.get('/', controller.listarPublicos);
router.get('/mis-emprendimientos', verificarToken, requiereRol('usuario'), controller.listarMisEmprendimientos);
router.post('/', verificarToken, requiereRol('usuario'), upload.single('foto'), controller.crear);
router.put('/:id/aprobar', verificarToken, requiereModerador(MODULO_TURISMO), controller.aprobar);
router.put('/:id/rechazar', verificarToken, requiereModerador(MODULO_TURISMO), controller.rechazar);
router.put('/:id', verificarToken, requiereRol('usuario'), upload.single('foto'), controller.actualizar);
router.delete('/:id', verificarToken, requiereRol('admin'), controller.eliminar);
router.get('/:id', controller.obtenerDetallePublico);

module.exports = router;
