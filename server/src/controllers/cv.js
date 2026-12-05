import * as cvService from '../services/cv.js';

export async function upload(req, res) {
  res.json(await cvService.parseCv(req.file));
}
