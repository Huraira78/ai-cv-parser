import path from 'node:path';
import multer from 'multer';
import { ERRORS, UPLOAD } from '../config/constants.js';
import { AppError } from './errorHandler.js';

function fileFilter(req, file, cb) {
  const extension = path.extname(file.originalname).toLowerCase();
  if (Object.hasOwn(UPLOAD.types, extension)) {
    if (UPLOAD.types[extension] === file.mimetype) return cb(null, true);
  }
  cb(new AppError(ERRORS.UNSUPPORTED_FILE_TYPE));
}

/** Accepts one PDF or DOCX up to the size limit, held in memory only (never written to disk). */
export const uploadCv = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: UPLOAD.maxBytes, files: 1 },
  fileFilter,
}).single(UPLOAD.fieldName);
