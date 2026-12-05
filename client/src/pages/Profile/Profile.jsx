import { useEffect, useState } from 'react';
import { deleteProfile, getProfile, saveProfile } from '../../api/profile.js';
import ProfileForm from '../../components/ProfileForm.jsx';
import RequestState from '../../components/RequestState.jsx';
import { pageTitle } from '../../constants/labels.js';
import styles from './Profile.module.css';

function useStoredProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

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

  return { profile, setProfile, loading, loadError };
}

export default function Profile() {
  const { profile, setProfile, loading, loadError } = useStoredProfile();
  const [pending, setPending] = useState(''); // '' | 'save' | 'delete'
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  // Bumped after each save or delete so the form shows exactly what the server stored.
  const [formKey, setFormKey] = useState(0);

  async function run(kind, action, successMessage) {
    setPending(kind);
    setError('');
    setMessage('');
    try {
      setProfile(await action());
      setFormKey((key) => key + 1);
      setMessage(successMessage);
    } catch (err) {
      setError(err.message);
    } finally {
      setPending('');
    }
  }

  const handleSave = (next) =>
    run('save', () => saveProfile(next), 'Profile saved.');

  function handleDelete() {
    if (!window.confirm('Delete your profile? This cannot be undone.')) return;
    run('delete', () => deleteProfile().then(() => null), 'Profile deleted.');
  }

  if (loading || loadError) {
    return <RequestState loading={loading} error={loadError} />;
  }

  return (
    <section aria-labelledby="profile-heading">
      <title>{pageTitle('Profile')}</title>
      <h1 id="profile-heading">Your career profile</h1>
      <p className={styles.intro}>
        Your reusable career details. Every tailored CV version starts from this
        profile.
      </p>
      <ProfileForm
        key={formKey}
        profile={profile}
        onSubmit={handleSave}
        submitLabel={pending === 'save' ? 'Saving…' : 'Save profile'}
        submitting={Boolean(pending)}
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
          disabled={Boolean(pending)}
        >
          {pending === 'delete' ? 'Deleting…' : 'Delete profile'}
        </button>
      )}
    </section>
  );
}
