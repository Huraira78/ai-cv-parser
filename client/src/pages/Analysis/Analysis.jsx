import { useId, useState } from 'react';
import { Link } from 'react-router';
import { toast } from 'sonner';
import { analyzeCv, applySuggestions } from '../../api/analysis.js';
import { getProfile } from '../../api/profile.js';
import AnalysisResult from '../../components/AnalysisResult.jsx';
import ProfileForm from '../../components/ProfileForm.jsx';
import RequestState from '../../components/RequestState.jsx';
import { useCvPdf } from '../../components/useCvPdf.jsx';
import { useLoad } from '../../components/useLoad.js';
import { pageTitle } from '../../constants/labels.js';
import {
  MAX_JOB_DESCRIPTION_CHARS,
  MIN_JOB_DESCRIPTION_CHARS,
} from '../../constants/limits.js';
import { ROUTES } from '../../constants/routes.js';
import styles from './Analysis.module.css';

function AnalysisForm({ content, onAnalysed }) {
  const inputId = useId();
  const [jobDescription, setJobDescription] = useState('');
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
      const analysis = await analyzeCv(content, jobDescription);
      // The job is kept with its result, so later edits to the box do not change what is applied.
      onAnalysed({ analysis, jobDescription });
      toast.success('Your analysis is ready.');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAnalyzing(false);
    }
  }

  return (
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
  );
}

// The CV for this job, editable and downloadable; nothing here is saved.
function TailoredCv({ cv }) {
  const { download, pdf } = useCvPdf();

  return (
    <section aria-labelledby="tailored-heading" className={styles.tailored}>
      <h2 id="tailored-heading">Your CV for this job</h2>
      <p className={styles.hint}>
        Edit anything you like, replace any [placeholders], then download it.
        Nothing here is saved to your profile.
      </p>
      <ProfileForm
        profile={cv}
        onSubmit={download}
        submitLabel="Download PDF"
        submitting={false}
      />
      <p className={styles.downloadHint}>
        Your browser’s print window opens: choose “Save as PDF” as the
        destination.
      </p>
      {pdf}
    </section>
  );
}

function AnalysisWorkspace({ profile }) {
  const [result, setResult] = useState(null); // { analysis, jobDescription }
  const [cv, setCv] = useState(profile);
  // Bumped whenever `cv` is replaced, so the form reloads with it.
  const [cvKey, setCvKey] = useState(0);
  const [applying, setApplying] = useState(false);

  function showResult(next) {
    setResult(next);
    setCv(profile);
    setCvKey((key) => key + 1);
  }

  async function handleApply(suggestions) {
    setApplying(true);
    try {
      setCv(
        await applySuggestions(profile, result.jobDescription, suggestions),
      );
      setCvKey((key) => key + 1);
      toast.success(
        'Suggestions applied. Review your CV below, then download it.',
      );
    } catch (err) {
      toast.error(err.message);
    } finally {
      setApplying(false);
    }
  }

  return (
    <>
      <AnalysisForm content={profile} onAnalysed={showResult} />
      {result && (
        <>
          <AnalysisResult
            analysis={result.analysis}
            onApply={handleApply}
            applying={applying}
          />
          <TailoredCv key={cvKey} cv={cv} />
        </>
      )}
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
            We check your saved profile against the job, suggest improvements
            and can apply the ones you pick. Your profile is never changed.
          </p>
          <AnalysisWorkspace profile={profile} />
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
