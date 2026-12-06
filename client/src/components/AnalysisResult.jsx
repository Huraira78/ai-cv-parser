import { useId } from 'react';
import { ATS_LABEL, BREAKDOWN_LABELS } from '../constants/labels.js';
import { ATS_MAX_SCORE } from '../constants/limits.js';
import styles from './AnalysisResult.module.css';

const percent = (value, max) => (max ? Math.round((value / max) * 100) : 0);

/** Shows an analysis: the ATS readiness score and breakdown, missing keywords and suggestions. */
export default function AnalysisResult({ analysis }) {
  const headingId = useId();
  const { atsScore, breakdown, missingKeywords, suggestions } = analysis;

  return (
    <section aria-labelledby={headingId} className={`card ${styles.result}`}>
      <div className={styles.summary}>
        <div
          className="score-ring"
          style={{ '--score': percent(atsScore, ATS_MAX_SCORE) }}
          aria-hidden="true"
        >
          {atsScore}
        </div>
        <div>
          <h2 id={headingId}>{ATS_LABEL}</h2>
          <p className={styles.score}>
            <strong>{atsScore}</strong> / {ATS_MAX_SCORE}
          </p>
        </div>
      </div>
      <dl className={styles.breakdown}>
        {Object.entries(BREAKDOWN_LABELS).map(([part, label]) => (
          <div
            key={part}
            style={{
              '--fill': `${percent(breakdown[part].score, breakdown[part].max)}%`,
            }}
          >
            <dt>{label}</dt>
            <dd>
              {breakdown[part].score} / {breakdown[part].max}
            </dd>
          </div>
        ))}
      </dl>

      <h3>Missing keywords</h3>
      {missingKeywords.length > 0 ? (
        <ul className={styles.tags}>
          {missingKeywords.map((keyword) => (
            <li key={keyword}>{keyword}</li>
          ))}
        </ul>
      ) : (
        <p>None. Every keyword from the job was found.</p>
      )}

      <h3>Suggestions</h3>
      {suggestions.length > 0 ? (
        <ol className={styles.suggestions}>
          {suggestions.map((suggestion, index) => (
            // A static list that is replaced as a whole, so the index is a stable key.
            <li key={index}>{suggestion}</li>
          ))}
        </ol>
      ) : (
        <p>No suggestions for this job.</p>
      )}
    </section>
  );
}
