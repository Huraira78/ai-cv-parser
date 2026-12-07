import * as analysisService from '../services/analysis.js';

export async function analyze(req, res) {
  const { content, jobDescription } = req.valid.body;
  res.json({
    analysis: await analysisService.analyzeCv(content, jobDescription),
  });
}

export async function applySuggestions(req, res) {
  const { content, jobDescription, suggestions } = req.valid.body;
  res.json({
    content: await analysisService.applySuggestions(
      content,
      jobDescription,
      suggestions,
    ),
  });
}
