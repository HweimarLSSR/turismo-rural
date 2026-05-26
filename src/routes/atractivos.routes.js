const express = require('express');
const upload = require('../config/multer');
const controller = require('../controllers/atractivos.controller');
const {
  verificarToken,
  requiereRol,
  requiereModerador
} = require('../middleware/auth.middleware');

const router = express.Router();
const MODULO_TURISMO = 'turismo-travesias';

router.get('/', controller.listarPublicos);
router.post('/', verificarToken, requiereRol('usuario'), upload.single('foto'), controller.crear);
router.put('/:id/aprobar', verificarToken, requiereModerador(MODULO_TURISMO), controller.aprobar);
router.put('/:id/rechazar', verificarToken, requiereModerador(MODULO_TURISMO), controller.rechazar);
router.get('/:id', controller.obtenerDetallePublico);

module.exports = router;
