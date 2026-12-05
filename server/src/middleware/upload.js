import path from 'node:path';
import multer from 'multer';
import {
  ERRORS,
  MULTER_FILE_TOO_LARGE_CODE,
  UPLOAD,
} from '../config/constants.js';
import { AppError } from './errorHandler.js';

function fileFilter(req, file, cb) {
  const extension = path.extname(file.originalname).toLowerCase();
  if (UPLOAD.types[extension] === file.mimetype) return cb(null, true);
  cb(new AppError(ERRORS.UNSUPPORTED_FILE_TYPE));
}

const parseUpload = multer({
  storage: multer.memoryStorage(),
  // One file and no other fields, so nothing but the CV is buffered.
  limits: { fileSize: UPLOAD.maxBytes, files: 1, fields: 0 },
  fileFilter,
}).single(UPLOAD.fieldName);

// Multer and busboy errors (limits, malformed multipart) are all client errors.
function toUploadError(err) {
  if (!err || err instanceof AppError) return err;
  if (err.code === MULTER_FILE_TOO_LARGE_CODE) {
    return new AppError(ERRORS.FILE_TOO_LARGE);
  }
  return new AppError(ERRORS.BAD_REQUEST, undefined, { cause: err });
}

/**
 * Requires one PDF or DOCX up to the size limit as req.file, held in memory only
 * (never written to disk); its mimetype is checked against the extension.
 */
export function uploadCv(req, res, next) {
  parseUpload(req, res, (err) => {
    if (!err && !req.file) return next(new AppError(ERRORS.NO_FILE));
    next(toUploadError(err));
  });
}
