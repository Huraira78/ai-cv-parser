import { useId, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { getProfile } from '../../api/profile.js';
import { createVersion, listVersions } from '../../api/versions.js';
import RequestState from '../../components/RequestState.jsx';
import { useLoad } from '../../components/useLoad.js';
import { pageTitle } from '../../constants/labels.js';
import {
  ATS_MAX_SCORE,
  VERSION_TITLE_MAX_CHARS,
} from '../../constants/limits.js';
import { ROUTES, versionRoute } from '../../constants/routes.js';
import styles from './Versions.module.css';

function NewVersionForm({ profile }) {
  const navigate = useNavigate();
  const idPrefix = useId();
  const [title, setTitle] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setCreating(true);
    setError('');
    try {
      const version = await createVersion({
        title,
        targetRole: targetRole.trim() || null,
        jobDescription: null,
        content: profile,
      });
      navigate(versionRoute(version.id));
    } catch (err) {
      setError(err.message);
      setCreating(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.newForm}>
      <h2>New version</h2>
      <p className={styles.hint}>Starts as a copy of your saved profile.</p>
      <label htmlFor={`${idPrefix}-title`}>Title *</label>
      <input
        id={`${idPrefix}-title`}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={VERSION_TITLE_MAX_CHARS}
        placeholder="e.g. Acme backend engineer"
        required
      />
      <label htmlFor={`${idPrefix}-role`}>Target role</label>
      <input
        id={`${idPrefix}-role`}
        value={targetRole}
        onChange={(event) => setTargetRole(event.target.value)}
        maxLength={VERSION_TITLE_MAX_CHARS}
      />
      <div className={styles.actions}>
        <button type="submit" className="button" disabled={creating}>
          {creating ? 'Creating…' : 'Create version'}
        </button>
      </div>
      <RequestState error={error} />
    </form>
  );
}

function VersionList({ versions }) {
  if (versions.length === 0) {
    return <p>No versions yet. Create one for the next job you apply to.</p>;
  }
  return (
    <ul className={styles.list}>
      {versions.map((version) => (
        <li key={version.id}>
          <Link to={versionRoute(version.id)} className={styles.title}>
            {version.title}
          </Link>
          {version.targetRole && <span>{version.targetRole}</span>}
          <span className={styles.meta}>
            {version.atsScore === null
              ? 'Not analysed'
              : `ATS readiness ${version.atsScore} / ${ATS_MAX_SCORE}`}
            {' · '}
            Updated {new Date(version.updatedAt).toLocaleDateString()}
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function Versions() {
  const profile = useLoad(getProfile);
  const versions = useLoad(listVersions);
  const loading = profile.loading || versions.loading;
  const error = profile.error || versions.error;

  if (loading || error) return <RequestState loading={loading} error={error} />;

  return (
    <section aria-labelledby="versions-heading">
      <title>{pageTitle('CV versions')}</title>
      <h1 id="versions-heading">CV versions</h1>
      <p className={styles.hint}>
        Keep a separate CV tailored to each job, with its own analysis.
      </p>
      <VersionList versions={versions.data} />
      {profile.data ? (
        <NewVersionForm profile={profile.data} />
      ) : (
        <p>
          New versions start from your profile.{' '}
          <Link to={ROUTES.upload}>Upload a CV</Link> or{' '}
          <Link to={ROUTES.profile}>fill in your profile</Link> first.
        </p>
      )}
    </section>
  );
}
