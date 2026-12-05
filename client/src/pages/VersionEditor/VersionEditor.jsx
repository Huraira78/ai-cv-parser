import { useCallback, useId, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  analyzeVersion,
  deleteVersion,
  getVersion,
  updateVersion,
} from '../../api/versions.js';
import AnalysisResult from '../../components/AnalysisResult.jsx';
import ProfileForm from '../../components/ProfileForm.jsx';
import RequestState from '../../components/RequestState.jsx';
import { useLoad } from '../../components/useLoad.js';
import { pageTitle } from '../../constants/labels.js';
import {
  MIN_JOB_DESCRIPTION_CHARS,
  VERSION_TITLE_MAX_CHARS,
} from '../../constants/limits.js';
import { ROUTES } from '../../constants/routes.js';
import styles from './VersionEditor.module.css';

const toDetails = (version) => ({
  title: version.title,
  targetRole: version.targetRole ?? '',
  jobDescription: version.jobDescription ?? '',
});

// Rendered inside ProfileForm, so one submit saves these fields and the CV content together.
function VersionDetails({ details, onChange }) {
  const idPrefix = useId();
  const field = (key) => ({
    id: `${idPrefix}-${key}`,
    value: details[key],
    onChange: (event) => onChange({ ...details, [key]: event.target.value }),
  });

  return (
    <fieldset className={styles.details}>
      <legend>This version</legend>
      <label htmlFor={`${idPrefix}-title`}>Title *</label>
      <input {...field('title')} maxLength={VERSION_TITLE_MAX_CHARS} required />
      <label htmlFor={`${idPrefix}-targetRole`}>Target role</label>
      <input {...field('targetRole')} maxLength={VERSION_TITLE_MAX_CHARS} />
      <label htmlFor={`${idPrefix}-jobDescription`}>Job description</label>
      <textarea {...field('jobDescription')} rows={8} />
    </fieldset>
  );
}

function AnalysisPanel({ version, analysing, disabled, onAnalyse }) {
  const ready =
    (version.jobDescription ?? '').length >= MIN_JOB_DESCRIPTION_CHARS;

  return (
    <section aria-label="Analysis" className={styles.analysis}>
      <button
        type="button"
        className="button"
        onClick={onAnalyse}
        disabled={!ready || disabled}
      >
        {analysing ? 'Analysing…' : 'Analyse against the job'}
      </button>
      <p className={styles.hint}>
        {ready
          ? 'Analyses the last saved version. Saving changes clears the old result.'
          : `Add and save a job description (at least ${MIN_JOB_DESCRIPTION_CHARS} characters) to analyse this version.`}
      </p>
      {version.analysis && <AnalysisResult analysis={version.analysis} />}
    </section>
  );
}

function Editor({ version, setVersion }) {
  const navigate = useNavigate();
  const [details, setDetails] = useState(() => toDetails(version));
  const [pending, setPending] = useState(''); // '' | 'save' | 'analyse' | 'delete'
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  // Bumped after a save so the form shows exactly what the server stored.
  const [formKey, setFormKey] = useState(0);

  async function run(kind, action, successMessage) {
    setPending(kind);
    setError('');
    setMessage('');
    try {
      await action();
      setMessage(successMessage);
    } catch (err) {
      setError(err.message);
    } finally {
      setPending('');
    }
  }

  const handleSave = (content) =>
    run(
      'save',
      async () => {
        const saved = await updateVersion(version.id, {
          title: details.title,
          targetRole: details.targetRole.trim() || null,
          jobDescription: details.jobDescription.trim() || null,
          content,
        });
        setVersion(saved);
        setDetails(toDetails(saved));
        setFormKey((key) => key + 1);
      },
      'Version saved.',
    );

  const handleAnalyse = () =>
    run(
      'analyse',
      async () => setVersion(await analyzeVersion(version.id)),
      'Analysis updated.',
    );

  async function handleDelete() {
    if (!window.confirm('Delete this CV version? This cannot be undone.')) {
      return;
    }
    setPending('delete');
    setError('');
    try {
      await deleteVersion(version.id);
      navigate(ROUTES.versions);
    } catch (err) {
      setError(err.message);
      setPending('');
    }
  }

  return (
    <>
      <ProfileForm
        key={formKey}
        profile={version.content}
        onSubmit={handleSave}
        submitLabel={pending === 'save' ? 'Saving…' : 'Save version'}
        submitting={Boolean(pending)}
      >
        <VersionDetails details={details} onChange={setDetails} />
      </ProfileForm>
      <div className={styles.feedback}>
        <RequestState error={error} />
        {message && <p role="status">{message}</p>}
      </div>
      <AnalysisPanel
        version={version}
        analysing={pending === 'analyse'}
        disabled={Boolean(pending)}
        onAnalyse={handleAnalyse}
      />
      <button
        type="button"
        className="button button-secondary"
        onClick={handleDelete}
        disabled={Boolean(pending)}
      >
        {pending === 'delete' ? 'Deleting…' : 'Delete version'}
      </button>
    </>
  );
}

function VersionPage({ id }) {
  const load = useCallback(() => getVersion(id), [id]);
  const { data: version, setData, loading, error } = useLoad(load);

  return (
    <section aria-labelledby="version-heading">
      <title>{pageTitle(version?.title ?? 'CV version')}</title>
      <p>
        <Link to={ROUTES.versions}>← All versions</Link>
      </p>
      <h1 id="version-heading">{version?.title ?? 'CV version'}</h1>
      {loading || error ? (
        <RequestState loading={loading} error={error} />
      ) : (
        <Editor version={version} setVersion={setData} />
      )}
    </section>
  );
}

export default function VersionEditor() {
  const { id } = useParams();
  // Keyed by id so moving to another version reloads it with fresh state.
  return <VersionPage key={id} id={id} />;
}
