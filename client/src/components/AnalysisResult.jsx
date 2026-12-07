import { useId, useState } from 'react';
import { ATS_LABEL, BREAKDOWN_LABELS } from '../constants/labels.js';
import { ATS_MAX_SCORE } from '../constants/limits.js';
import styles from './AnalysisResult.module.css';

const percent = (value, max) => (max ? Math.round((value / max) * 100) : 0);

/**
 * Shows an analysis: the ATS readiness score and breakdown, missing keywords and suggestions.
 * Pass `onApply(suggestions)` to let the user choose suggestions and apply them.
 */
export default function AnalysisResult({ analysis, onApply, applying }) {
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
      {/* Keyed by the list, so a new analysis starts with every suggestion ticked again. */}
      <Suggestions
        key={suggestions.join('\n')}
        suggestions={suggestions}
        onApply={onApply}
        applying={applying}
      />
    </section>
  );
}

// With onApply, each suggestion gets a checkbox (all ticked) and the chosen ones can be applied.
function Suggestions({ suggestions, onApply, applying }) {
  const [selected, setSelected] = useState(() => suggestions.map(() => true));
  if (suggestions.length === 0) return <p>No suggestions for this job.</p>;

  const chosen = suggestions.filter((_, index) => selected[index]);
  const toggle = (index) =>
    setSelected((list) => list.map((on, i) => (i === index ? !on : on)));

  return (
    <>
      <ol className={styles.suggestions}>
        {suggestions.map((suggestion, index) => (
          // A static list that is replaced as a whole, so the index is a stable key.
          <li key={index}>
            {onApply ? (
              <label className={styles.pick}>
                <input
                  type="checkbox"
                  checked={selected[index]}
                  onChange={() => toggle(index)}
                  disabled={applying}
                />
                <span>{suggestion}</span>
              </label>
            ) : (
              suggestion
            )}
          </li>
        ))}
      </ol>
      {onApply && (
        <div className={styles.apply}>
          <button
            type="button"
            className="button"
            onClick={() => onApply(chosen)}
            disabled={applying || chosen.length === 0}
          >
            {applying
              ? 'Applying…'
              : `Apply ${chosen.length} selected to my CV`}
          </button>
          <p className={styles.hint}>
            Rewrites your CV with the ticked suggestions. You review every
            change before it is saved or downloaded.
          </p>
        </div>
      )}
    </>
  );
}
