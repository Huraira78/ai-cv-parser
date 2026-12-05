import {
  ERRORS,
  MAX_PDF_PAGES,
  MIN_CV_TEXT_CHARS,
  UPLOAD,
} from '../config/constants.js';
import { AppError } from '../middleware/errorHandler.js';

// The parsers are imported on first use so they stay off every other route's cold start.
async function readPdf(buffer) {
  const { PDFParse } = await import('pdf-parse');
  const parser = new PDFParse({ data: buffer });
  try {
    // An empty joiner drops pdf-parse's default "-- 1 of 2 --" page markers.
    const { text } = await parser.getText({
      pageJoiner: '',
      first: MAX_PDF_PAGES,
    });
    return text;
  } finally {
    await parser.destroy();
  }
}

// simplification: mammoth inflates the whole DOCX zip in memory, so a crafted 2 MB "zip bomb"
// could exhaust memory; upgrade by checking the uncompressed size first or parsing in a worker.
async function readDocx(buffer) {
  const { default: mammoth } = await import('mammoth');
  const { value } = await mammoth.extractRawText({ buffer });
  return value;
}

// Keyed by the MIME types the upload middleware accepts (it has matched them to the extension).
const READERS = {
  [UPLOAD.types['.pdf']]: readPdf,
  [UPLOAD.types['.docx']]: readDocx,
};

function normaliseWhitespace(text) {
  return text
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Extracts plain text from a PDF or DOCX buffer. Throws UNREADABLE_FILE for broken or
 * protected files, and TEXT_TOO_SHORT when there is too little text (likely a scan).
 */
export async function extractText(buffer, mimetype) {
  const read = READERS[mimetype];
  let raw;
  try {
    raw = await read(buffer);
  } catch (err) {
    throw new AppError(ERRORS.UNREADABLE_FILE, undefined, { cause: err });
  }
  const text = normaliseWhitespace(raw);
  if (text.length < MIN_CV_TEXT_CHARS) {
    throw new AppError(ERRORS.TEXT_TOO_SHORT);
  }
  return text;
}
