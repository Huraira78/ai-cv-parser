import { useState } from 'react';
import { Link, generatePath, useNavigate } from 'react-router';
import { getProfile } from '../../api/profile.js';
import { createVersion, listVersions } from '../../api/versions.js';
import RequestState from '../../components/RequestState.jsx';
import VersionDetails from '../../components/VersionDetails.jsx';
import { useLoad } from '../../components/useLoad.js';
import { ATS_LABEL, pageTitle } from '../../constants/labels.js';
import { ATS_MAX_SCORE } from '../../constants/limits.js';
import { ROUTES } from '../../constants/routes.js';
import styles from './Versions.module.css';

const versionPath = (id) => generatePath(ROUTES.version, { id });

function NewVersionForm({ profile }) {
  const navigate = useNavigate();
  const [details, setDetails] = useState({
    title: '',
    targetRole: '',
    jobDescription: '',
  });
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setCreating(true);
    setError('');
    try {
      const version = await createVersion({ ...details, content: profile });
      navigate(versionPath(version.id));
    } catch (err) {
      setError(err.message);
      setCreating(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className={styles.newForm}>
      <h2>New version</h2>
      <p className={styles.hint}>Starts as a copy of your saved profile.</p>
      <VersionDetails details={details} onChange={setDetails} />
      <div>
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
          <Link to={versionPath(version.id)} className={styles.title}>
            {version.title}
          </Link>
          {version.targetRole && <span>{version.targetRole}</span>}
          <span className={styles.meta}>
            {version.atsScore === null
              ? 'Not analysed'
              : `${ATS_LABEL}: ${version.atsScore} / ${ATS_MAX_SCORE}`}
            {' · '}
            Updated {new Date(version.updatedAt).toLocaleDateString()}
          </span>
        </li>
      ))}
    </ul>
  );
}

// New versions copy the saved profile; a profile problem only affects this part of the page.
function NewVersionSection({ profile }) {
  if (profile.error) return <RequestState error={profile.error} />;
  if (profile.data) return <NewVersionForm profile={profile.data} />;
  return (
    <p>
      New versions start from your profile.{' '}
      <Link to={ROUTES.upload}>Upload a CV</Link> or{' '}
      <Link to={ROUTES.profile}>fill in your profile</Link> first.
    </p>
  );
}

export default function Versions() {
  const profile = useLoad(getProfile);
  const versions = useLoad(listVersions);
  const loading = profile.loading || versions.loading;

  if (loading || versions.error) {
    return <RequestState loading={loading} error={versions.error} />;
  }

  return (
    <section aria-labelledby="versions-heading">
      <title>{pageTitle('CV versions')}</title>
      <h1 id="versions-heading">CV versions</h1>
      <p className={styles.hint}>
        Keep a separate CV tailored to each job, with its own analysis.
      </p>
      <VersionList versions={versions.data} />
      <NewVersionSection profile={profile} />
    </section>
  );
}
