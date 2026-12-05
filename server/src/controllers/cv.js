import * as cvService from '../services/cv.js';

export async function upload(req, res) {
  const { buffer, mimetype } = req.file;
  res.json(await cvService.parseCv(buffer, mimetype));
}
