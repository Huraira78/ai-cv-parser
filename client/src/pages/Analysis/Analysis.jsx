import { useId, useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { analyzeCv } from '../../api/analysis.js';
import { getProfile } from '../../api/profile.js';
import AnalysisResult from '../../components/AnalysisResult.jsx';
import RequestState from '../../components/RequestState.jsx';
import { useLoad } from '../../components/useLoad.js';
import { pageTitle } from '../../constants/labels.js';
import {
  MAX_JOB_DESCRIPTION_CHARS,
  MIN_JOB_DESCRIPTION_CHARS,
} from '../../constants/limits.js';
import { ROUTES } from '../../constants/routes.js';
import styles from './Analysis.module.css';

function AnalysisForm({ content }) {
  const inputId = useId();
  const [jobDescription, setJobDescription] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    if (jobDescription.trim().length < MIN_JOB_DESCRIPTION_CHARS) {
      toast.error(
        `Paste the full job description (at least ${MIN_JOB_DESCRIPTION_CHARS} characters).`,
      );
      return;
    }
    setAnalyzing(true);
    try {
      setAnalysis(await analyzeCv(content, jobDescription));
      toast.success('Your analysis is ready.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAnalyzing(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} noValidate className="card">
        <label htmlFor={inputId} className={styles.label}>
          Job description
        </label>
        <p id={`${inputId}-hint`} className={styles.hint}>
          Paste the whole posting: responsibilities, requirements and nice to
          haves.
        </p>
        <textarea
          id={inputId}
          rows={12}
          value={jobDescription}
          onChange={(event) => setJobDescription(event.target.value)}
          maxLength={MAX_JOB_DESCRIPTION_CHARS}
          aria-describedby={`${inputId}-hint`}
          disabled={analyzing}
        />
        <div className={styles.actions}>
          <button type="submit" className="button" disabled={analyzing}>
            {analyzing ? 'Analysing…' : 'Analyse my CV'}
          </button>
        </div>
        {analyzing && (
          <p role="status" className={styles.hint}>
            Comparing your profile with the job. This can take up to a minute.
          </p>
        )}
      </form>
      {analysis && <AnalysisResult analysis={analysis} />}
    </>
  );
}

export default function Analysis() {
  const { data: profile, loading, error } = useLoad(getProfile);

  if (loading || error) {
    return <RequestState loading={loading} error={error} />;
  }

  return (
    <section aria-labelledby="analysis-heading">
      <title>{pageTitle('Analyse')}</title>
      <h1 id="analysis-heading">Analyse your CV for a job</h1>
      {profile ? (
        <>
          <p className={styles.intro}>
            We check your saved profile against the job and suggest
            improvements. Nothing is changed or saved.
          </p>
          <AnalysisForm content={profile} />
        </>
      ) : (
        <p className={`card ${styles.empty}`}>
          The analysis uses your saved profile.{' '}
          <Link to={ROUTES.upload}>Upload a CV</Link> or{' '}
          <Link to={ROUTES.profile}>fill in your profile</Link> first.
        </p>
      )}
    </section>
  );
}
