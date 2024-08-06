
const multer = require('multer');

const fileFilter = (req, files, cb) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png','image/gif', 'image/webp', 'application/pdf'];
 
  if (!allowedTypes.includes(files.mimetype)) {
    const error = new Error('File type not supported');
    error.statusCode = 422;
    return cb(error, false);
  }

  cb(null, true);
};

const upload = multer({
  dest: './public/uploads',  
  fileFilter, 
  limits: {
    fieldSize: 1024 * 1024 * 20, // Adjust the size as needed (e.g., 20MB)
  }
});
module.exports = upload;

