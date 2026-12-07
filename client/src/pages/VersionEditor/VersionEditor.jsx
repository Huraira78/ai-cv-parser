import { useCallback, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { toast } from 'sonner';
import { applySuggestions } from '../../api/analysis.js';
import {
  analyzeVersion,
  deleteVersion,
  getVersion,
  updateVersion,
} from '../../api/versions.js';
import AnalysisResult from '../../components/AnalysisResult.jsx';
import ProfileForm from '../../components/ProfileForm.jsx';
import RequestState from '../../components/RequestState.jsx';
import VersionDetails from '../../components/VersionDetails.jsx';
import { useCvPdf } from '../../components/useCvPdf.jsx';
import { useLoad } from '../../components/useLoad.js';
import { pageTitle } from '../../constants/labels.js';
import { MIN_JOB_DESCRIPTION_CHARS } from '../../constants/limits.js';
import { ROUTES } from '../../constants/routes.js';
import styles from './VersionEditor.module.css';

const pickDetails = ({ title, targetRole, jobDescription }) => ({
  title,
  targetRole,
  jobDescription,
});

function AnalysisPanel({ version, pending, onAnalyse, onApply }) {
  const ready =
    (version.jobDescription ?? '').length >= MIN_JOB_DESCRIPTION_CHARS;

  return (
    <section aria-label="Analysis" className={styles.analysis}>
      <button
        type="button"
        className="button"
        onClick={onAnalyse}
        disabled={!ready || Boolean(pending)}
      >
        {pending === 'analyse' ? 'Analysing…' : 'Analyse against the job'}
      </button>
      <p className={styles.hint}>
        {ready
          ? 'Analyses the last saved version. Saving changes clears the old result.'
          : `Add and save a job description (at least ${MIN_JOB_DESCRIPTION_CHARS} characters) to analyse this version.`}
      </p>
      {version.analysis && (
        <AnalysisResult
          analysis={version.analysis}
          onApply={onApply}
          applying={pending === 'apply'}
        />
      )}
    </section>
  );
}

function VersionActions({ version, pending, onDelete }) {
  const { download, pdf } = useCvPdf();

  return (
    <div className={styles.actions}>
      <button
        type="button"
        className="button button-secondary"
        onClick={() => download(version.content)}
        disabled={Boolean(pending)}
      >
        Download PDF
      </button>
      <button
        type="button"
        className="button button-danger"
        onClick={onDelete}
        disabled={Boolean(pending)}
      >
        {pending === 'delete' ? 'Deleting…' : 'Delete version'}
      </button>
      <p className={styles.hint}>
        Downloads the last saved version: choose “Save as PDF” in the print
        window.
      </p>
      {pdf}
    </div>
  );
}

function Editor({ version, setVersion }) {
  const navigate = useNavigate();
  const [details, setDetails] = useState(() => pickDetails(version));
  const [pending, setPending] = useState(''); // '' | 'save' | 'analyse' | 'apply' | 'delete'
  // What the form shows: the saved content, or an applied rewrite not saved yet.
  const [content, setContent] = useState(version.content);
  // Bumped whenever `content` is replaced, so the form reloads with it.
  const [formKey, setFormKey] = useState(0);

  async function run(kind, action, successMessage) {
    setPending(kind);
    try {
      await action();
      toast.success(successMessage);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPending('');
    }
  }

  const handleSave = (edited) =>
    run(
      'save',
      async () => {
        // updatedAt lets the server refuse a save that would overwrite a newer edit.
        const saved = await updateVersion(version.id, {
          ...details,
          content: edited,
          updatedAt: version.updatedAt,
        });
        setVersion(saved);
        setDetails(pickDetails(saved));
        setContent(saved.content);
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

  const handleApply = (suggestions) =>
    run(
      'apply',
      async () => {
        setContent(
          await applySuggestions(
            version.content,
            version.jobDescription,
            suggestions,
          ),
        );
        setFormKey((key) => key + 1);
      },
      'Suggestions applied. Review the changes, then save the version.',
    );

  function handleDelete() {
    if (!window.confirm('Delete this CV version? This cannot be undone.')) {
      return;
    }
    run(
      'delete',
      async () => {
        await deleteVersion(version.id);
        navigate(ROUTES.versions);
      },
      'Version deleted.',
    );
  }

  return (
    <>
      <ProfileForm
        key={formKey}
        profile={content}
        onSubmit={handleSave}
        submitLabel={pending === 'save' ? 'Saving…' : 'Save version'}
        submitting={Boolean(pending)}
      >
        <VersionDetails details={details} onChange={setDetails} />
      </ProfileForm>
      <AnalysisPanel
        version={version}
        pending={pending}
        onAnalyse={handleAnalyse}
        onApply={handleApply}
      />
      <VersionActions
        version={version}
        pending={pending}
        onDelete={handleDelete}
      />
    </>
  );
}

function VersionPage({ id }) {
  const load = useCallback(() => getVersion(id), [id]);
  const { data: version, setData, loading, error } = useLoad(load);

  return (
    <section aria-labelledby="version-heading">
      <title>{pageTitle(version?.title ?? 'CV version')}</title>
      <Link to={ROUTES.versions} className={styles.back}>
        ← All versions
      </Link>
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
