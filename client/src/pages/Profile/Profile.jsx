import { useEffect, useState } from 'react';
import { deleteProfile, getProfile, saveProfile } from '../../api/profile.js';
import ProfileForm from '../../components/ProfileForm.jsx';
import RequestState from '../../components/RequestState.jsx';
import { pageTitle } from '../../constants/labels.js';
import styles from './Profile.module.css';

export default function Profile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  // Bumped after a delete so the form starts again from an empty profile.
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    let active = true;
    getProfile()
      .then((loaded) => active && setProfile(loaded))
      .catch((err) => active && setLoadError(err.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  async function run(action, successMessage) {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await action();
      setMessage(successMessage);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const handleSave = (next) =>
    run(async () => setProfile(await saveProfile(next)), 'Profile saved.');

  function handleDelete() {
    if (!window.confirm('Delete your profile? This cannot be undone.')) return;
    run(async () => {
      await deleteProfile();
      setProfile(null);
      setFormKey((key) => key + 1);
    }, 'Profile deleted.');
  }

  return (
    <section aria-labelledby="profile-heading">
      <title>{pageTitle('Profile')}</title>
      <h1 id="profile-heading">Your career profile</h1>
      <p className={styles.intro}>
        Your reusable career details. Every tailored CV version starts from this
        profile.
      </p>
      {loading || loadError ? (
        <RequestState loading={loading} error={loadError} />
      ) : (
        <>
          <ProfileForm
            key={formKey}
            profile={profile}
            onSubmit={handleSave}
            submitLabel={busy ? 'Saving…' : 'Save profile'}
            submitting={busy}
          />
          <div className={styles.feedback}>
            <RequestState error={error} />
            {message && <p role="status">{message}</p>}
          </div>
          {profile && (
            <button
              type="button"
              className="button button-secondary"
              onClick={handleDelete}
              disabled={busy}
            >
              Delete profile
            </button>
          )}
        </>
      )}
    </section>
  );
}
