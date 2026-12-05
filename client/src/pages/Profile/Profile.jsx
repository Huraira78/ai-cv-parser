import { useAuth } from '../../components/useAuth.js';
import { pageTitle } from '../../constants/labels.js';
import styles from './Profile.module.css';

export default function Profile() {
  const { user } = useAuth();

  return (
    <section aria-labelledby="profile-heading">
      <title>{pageTitle('Profile')}</title>
      <h1 id="profile-heading">Your career profile</h1>
      <p className={styles.intro}>
        Signed in as <strong>{user.email}</strong>. Your profile form will
        appear here.
      </p>
    </section>
  );
}
