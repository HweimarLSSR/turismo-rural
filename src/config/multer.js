const path = require('path');
const multer = require('multer');

const uploadsPath = path.join(__dirname, '../../uploads');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsPath),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const safeExtension = path.extname(file.originalname).toLowerCase();
    cb(null, `${unique}${safeExtension}`);
  }
});

const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
      return cb(new Error('Formato de imagen no permitido. Use JPG, PNG o WEBP.'));
    }
    cb(null, true);
  }
});

module.exports = upload;
