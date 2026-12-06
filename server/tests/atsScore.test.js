import { describe, expect, it } from 'vitest';
import { ATS_WEIGHTS, MAX_JOB_TERMS } from '../src/config/constants.js';
import { computeAtsScore } from '../src/services/atsScore.js';

const cv = {
  name: 'Ada Lovelace',
  summary: 'Backend engineer building APIs with Node.js.',
  contact: { email: 'ada@example.com', phone: null, location: null, links: [] },
  skills: ['Node.js', 'C++', 'PostgreSQL'],
  education: [
    {
      institution: 'University of London',
      degree: 'BSc',
      field: 'Computer Science',
      startDate: '2014',
      endDate: '2017',
      details: null,
    },
  ],
  experience: [
    {
      title: 'Backend Engineer',
      company: 'Acme',
      location: null,
      startDate: '2018',
      endDate: null,
      highlights: ['Built REST APIs for 1M users', 'Led code reviews'],
    },
  ],
  projects: [
    { name: 'Queue', description: null, technologies: ['Redis'], link: null },
  ],
};

const score = (terms, content = cv) =>
  computeAtsScore(content, { requiredSkills: [], keywords: [], ...terms });

describe('computeAtsScore', () => {
  it('gives 100 when every term and section is present', () => {
    const result = score({
      requiredSkills: ['node.js', 'C++', 'Redis'],
      keywords: ['REST APIs', 'code reviews', 'Backend Engineer'],
    });

    expect(result.atsScore).toBe(100);
    expect(result.missingKeywords).toEqual([]);
  });

  it('scores each part by its weight and lists what is missing', () => {
    const result = score({
      requiredSkills: ['Node.js', 'Kubernetes'],
      keywords: ['REST APIs', 'GraphQL', 'code reviews', 'Agile'],
    });

    expect(result.breakdown).toEqual({
      keywords: { score: 25, max: ATS_WEIGHTS.keywords },
      skills: { score: 15, max: ATS_WEIGHTS.skills },
      sections: { score: 20, max: ATS_WEIGHTS.sections },
    });
    expect(result.atsScore).toBe(60);
    expect(result.missingKeywords).toEqual(['Kubernetes', 'GraphQL', 'Agile']);
  });

  it('matches whole terms only', () => {
    const content = { ...cv, skills: ['JavaScript', 'C++', 'C#', 'ASP.NET'] };

    const result = score(
      { requiredSkills: ['Java', 'C', '.NET', 'C#'] },
      content,
    );

    expect(result.missingKeywords).toEqual(['Java', 'C']);
  });

  it('gives no dates point when there is no experience', () => {
    const result = score({}, { ...cv, experience: [] });

    // Two of six checks fail: experience present, and dates on experience.
    expect(result.breakdown.sections.score).toBe(13);
  });

  it('looks for required skills only in the skills section and project technologies', () => {
    const result = score({
      requiredSkills: ['REST APIs'],
      keywords: ['REST APIs'],
    });

    expect(result.breakdown.skills.score).toBe(0);
    expect(result.missingKeywords).toEqual(['REST APIs']);
  });

  it('ignores blank and duplicate terms, also across lists', () => {
    const result = score({
      requiredSkills: ['SQL', ' sql ', ''],
      keywords: ['SQL', 'Agile'],
    });

    expect(result.missingKeywords).toEqual(['SQL', 'Agile']);
  });

  it('gives full keyword and skill marks when the job asks for none', () => {
    const result = score({});

    expect(result.atsScore).toBe(100);
  });

  it('takes points off for missing sections', () => {
    const content = {
      ...cv,
      summary: null,
      contact: { email: null, phone: null, location: null, links: [] },
      education: [],
    };

    const result = score({}, content);

    expect(result.breakdown.sections.score).toBe(ATS_WEIGHTS.sections / 2);
  });

  it(`checks at most ${MAX_JOB_TERMS} terms per list`, () => {
    const keywords = Array.from(
      { length: MAX_JOB_TERMS + 5 },
      (_, i) => `k${i}`,
    );

    const result = score({ keywords });

    expect(result.missingKeywords).toHaveLength(MAX_JOB_TERMS);
  });

  it('is deterministic', () => {
    const terms = { requiredSkills: ['Node.js'], keywords: ['Agile'] };

    expect(score(terms)).toEqual(score(terms));
  });
});
