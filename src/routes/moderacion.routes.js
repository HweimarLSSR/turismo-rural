const express = require('express');
const controller = require('../controllers/moderacion.controller');
const { verificarToken, requiereModerador } = require('../middleware/auth.middleware');

const router = express.Router();
const MODULO_TURISMO = 'turismo-travesias';

router.get('/pendientes', verificarToken, requiereModerador(MODULO_TURISMO), controller.listarPendientes);

module.exports = router;
