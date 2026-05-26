require('dotenv').config();

const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { testConnection } = require('./src/config/postgres');
const jwt = require('jsonwebtoken');
const { runMigrationsIfEnabled, runSeedsIfEnabled } = require('./src/scripts/database');
const emprendimientosRoutes = require('./src/routes/emprendimientos.routes');
const atractivosRoutes = require('./src/routes/atractivos.routes');
const moderacionRoutes = require('./src/routes/moderacion.routes');
const { notFound, errorHandler } = require('./src/middleware/error.middleware');

const app = express();
const PORT = Number(process.env.PORT || 3005);
const uploadsDir = path.join(__dirname, 'uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
  : '*';

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use('/uploads', express.static(uploadsDir));


function responderAuthDemo(req, res) {
  if (String(process.env.ALLOW_DEMO_AUTH || '').toLowerCase() !== 'true') {
    return res.status(404).json({ error: 'Ruta no encontrada' });
  }

  const rolSolicitado = ['usuario', 'moderador', 'admin'].includes(req.query.rol) ? req.query.rol : 'usuario';
  const payload = {
    userId: rolSolicitado === 'admin' ? 'demo-admin' : rolSolicitado === 'moderador' ? 'demo-moderador' : 'demo-usuario',
    nombre: rolSolicitado === 'admin' ? 'Administrador Demo' : rolSolicitado === 'moderador' ? 'Moderador Comunitario' : 'Emprendedor Demo',
    rol: rolSolicitado,
    modulo: rolSolicitado === 'moderador' ? 'turismo-travesias' : undefined
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET || 'turismo-secret-local', { expiresIn: '8h' });
  res.json({ token, usuario: payload });
}

app.get('/auth/demo', responderAuthDemo);
app.get('/api/auth/demo', responderAuthDemo);

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    servicio: 'turismo-travesias',
    version: '1.0.0',
    timestamp: new Date().toISOString()
  });
});

app.use('/emprendimientos', emprendimientosRoutes);
app.use('/atractivos', atractivosRoutes);
app.use('/moderacion', moderacionRoutes);
app.use('/api/emprendimientos', emprendimientosRoutes);
app.use('/api/atractivos', atractivosRoutes);
app.use('/api/moderacion', moderacionRoutes);

app.use(notFound);
app.use(errorHandler);

async function startServer() {
  try {
    await testConnection();
    await runMigrationsIfEnabled();
    await runSeedsIfEnabled();
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Turismo Travesías API corriendo en puerto ${PORT}`);
    });
  } catch (error) {
    const message = error?.message || String(error) || 'Error desconocido';
    console.error('No se pudo iniciar el servidor:', message);

    if (error?.errors && Array.isArray(error.errors)) {
      console.error('Detalles del error de conexión:');
      error.errors.forEach((innerError, index) => {
        console.error(`${index + 1}. ${innerError?.message || String(innerError)}`);
        if (innerError?.stack) {
          console.error(innerError.stack);
        }
      });
    } else if (error?.stack) {
      console.error(error.stack);
    }

    process.exit(1);
  }
}

startServer();

module.exports = app;
