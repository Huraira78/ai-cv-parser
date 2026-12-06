// Mirrors the server's rules for instant feedback; the server stays the source of truth.
export const PASSWORD_MIN_LENGTH = 8;

export const UPLOAD_FIELD_NAME = 'file';
export const MAX_UPLOAD_MB = 2;
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;
export const ACCEPTED_CV_EXTENSIONS = ['.pdf', '.docx'];
export const MIN_JOB_DESCRIPTION_CHARS = 50;
export const MAX_JOB_DESCRIPTION_CHARS = 8_000;
export const ATS_MAX_SCORE = 100;
export const VERSION_TITLE_MAX_CHARS = 120;
export const MAX_VERSIONS_PER_USER = 20;
