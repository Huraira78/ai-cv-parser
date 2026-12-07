import { ATS_WEIGHTS, MAX_JOB_TERMS } from '../config/constants.js';

// Each check is an equal share of the sections & formatting points.
const SECTION_CHECKS = [
  (cv) => Boolean(cv.contact.email || cv.contact.phone),
  (cv) => Boolean(cv.summary),
  (cv) => cv.skills.length > 0,
  (cv) => cv.experience.length > 0,
  (cv) => cv.education.length > 0,
  (cv) =>
    cv.experience.length > 0 &&
    cv.experience.every((job) => Boolean(job.startDate)),
];

const normalise = (text) => text.toLowerCase().replace(/\s+/g, ' ').trim();

function allText(value) {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(allText);
  if (value && typeof value === 'object') {
    return Object.values(value).flatMap(allText);
  }
  return [];
}

// Whole-term match: "Java" is not found in "JavaScript", nor "C" in "C++" or "C#". A term that
// starts or ends with a symbol (".NET", "C++") has no boundary on that side, so ".NET"
// is found in "ASP.NET".
function containsTerm(text, term) {
  const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const before = /^[a-z0-9]/.test(term) ? '(?<![a-z0-9])' : '';
  const after = /[a-z0-9]$/.test(term) ? '(?![a-z0-9+#])' : '';
  return new RegExp(`${before}${escaped}${after}`).test(text);
}

/** All the text of a CV, normalised for whole-term matching with hasTerm. */
export const cvText = (content) => normalise(allText(content).join(' | '));

/** Whether `term` appears as a whole term in normalised text (see cvText). */
export const hasTerm = (text, term) => containsTerm(text, normalise(term));

// Trims, drops blanks and case-insensitive duplicates (also across lists via `taken`), caps the count.
function uniqueTerms(terms, taken) {
  const unique = [];
  for (const term of terms) {
    const key = normalise(term);
    if (!key || taken.has(key)) continue;
    taken.add(key);
    unique.push(term.trim());
    if (unique.length === MAX_JOB_TERMS) break;
  }
  return unique;
}

function matchTerms(terms, text) {
  const missing = terms.filter((term) => !hasTerm(text, term));
  // Nothing asked for means nothing missing: full marks for that part.
  const share = terms.length ? 1 - missing.length / terms.length : 1;
  return { missing, share };
}

const points = (max, share) => ({ score: Math.round(max * share), max });

/**
 * ATS readiness (a heuristic, not a hiring prediction): a deterministic 0-100 score for CV content
 * against terms extracted from a job. Keywords are searched in the whole CV, required skills in
 * the Skills section and project technologies, plus a fixed checklist of sections.
 */
export function computeAtsScore(content, { requiredSkills, keywords }) {
  const taken = new Set();
  const skillTerms = uniqueTerms(requiredSkills, taken);
  const keywordTerms = uniqueTerms(keywords, taken);
  const technologies = content.projects.flatMap((p) => p.technologies);
  const skillsText = normalise(
    [...content.skills, ...technologies].join(' | '),
  );
  const skills = matchTerms(skillTerms, skillsText);
  const keywordsFound = matchTerms(keywordTerms, cvText(content));
  const passed = SECTION_CHECKS.filter((check) => check(content)).length;

  const breakdown = {
    keywords: points(ATS_WEIGHTS.keywords, keywordsFound.share),
    skills: points(ATS_WEIGHTS.skills, skills.share),
    sections: points(ATS_WEIGHTS.sections, passed / SECTION_CHECKS.length),
  };
  const atsScore = Object.values(breakdown).reduce(
    (sum, p) => sum + p.score,
    0,
  );
  return {
    atsScore,
    breakdown,
    missingKeywords: [...skills.missing, ...keywordsFound.missing],
  };
}
