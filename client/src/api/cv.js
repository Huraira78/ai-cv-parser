import { UPLOAD_FIELD_NAME } from '../constants/limits.js';
import { API_PATHS } from '../constants/routes.js';
import { request } from './request.js';

/** Sends a CV file for parsing; resolves to { profile, truncated }. Nothing is saved. */
export function uploadCv(file) {
  const form = new FormData();
  form.append(UPLOAD_FIELD_NAME, file);
  return request(API_PATHS.cvUpload, { method: 'POST', body: form });
}
