import { useState } from 'react';
import { toast } from 'sonner';
import { deleteProfile, getProfile, saveProfile } from '../../api/profile.js';
import ProfileForm from '../../components/ProfileForm.jsx';
import RequestState from '../../components/RequestState.jsx';
import { useLoad } from '../../components/useLoad.js';
import { pageTitle } from '../../constants/labels.js';
import styles from './Profile.module.css';

export default function Profile() {
  const {
    data: profile,
    setData: setProfile,
    loading,
    error: loadError,
  } = useLoad(getProfile);
  const [pending, setPending] = useState(''); // '' | 'save' | 'delete'
  // Bumped after each save or delete so the form shows exactly what the server stored.
  const [formKey, setFormKey] = useState(0);

  async function run(kind, action, successMessage) {
    setPending(kind);
    try {
      setProfile(await action());
      setFormKey((key) => key + 1);
      toast.success(successMessage);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPending('');
    }
  }

  const handleSave = (next) =>
    run('save', () => saveProfile(next), 'Profile saved.');

  function handleDelete() {
    if (!window.confirm('Delete your profile? This cannot be undone.')) return;
    run('delete', deleteProfile, 'Profile deleted.');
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
      {profile && (
        <div className={`card ${styles.danger}`}>
          <div>
            <h2>Delete profile</h2>
            <p className={styles.intro}>
              Removes your saved profile. This cannot be undone.
            </p>
          </div>
          <button
            type="button"
            className="button button-danger"
            onClick={handleDelete}
            disabled={Boolean(pending)}
          >
            {pending === 'delete' ? 'Deleting…' : 'Delete profile'}
          </button>
        </div>
      )}
    </section>
  );
}
