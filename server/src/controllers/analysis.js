import * as analysisService from '../services/analysis.js';

export async function analyze(req, res) {
  const { content, jobDescription } = req.valid.body;
  res.json({
    analysis: await analysisService.analyzeCv(content, jobDescription),
  });
}
