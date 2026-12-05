import { Suspense, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import { APP_NAME } from '../constants/labels.js';
import { ROUTES } from '../constants/routes.js';
import styles from './Layout.module.css';
import RequestState from './RequestState.jsx';
import { useAuth } from './useAuth.js';

/** Shell for every app page: header, navigation and a noindex robots tag. */
export default function Layout() {
  const { user, logout } = useAuth();
  const [logoutError, setLogoutError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLogoutError('');
    setLoggingOut(true);
    try {
      await logout();
    } catch (err) {
      setLogoutError(err.message);
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <>
      <meta name="robots" content="noindex" />
      <header className={styles.header}>
        <Link to={ROUTES.home} className={styles.brand}>
          {APP_NAME}
        </Link>
        {user && (
          <nav aria-label="Main" className={styles.nav}>
            <NavLink to={ROUTES.profile} className={styles.link}>
              Profile
            </NavLink>
            <NavLink to={ROUTES.upload} className={styles.link}>
              Upload CV
            </NavLink>
            <NavLink to={ROUTES.analyze} className={styles.link}>
              Analyse
            </NavLink>
            <NavLink to={ROUTES.versions} className={styles.link}>
              Versions
            </NavLink>
            <span className={styles.email}>{user.email}</span>
            <button
              type="button"
              className="button button-secondary"
              onClick={handleLogout}
              disabled={loggingOut}
            >
              {loggingOut ? 'Logging out…' : 'Log out'}
            </button>
          </nav>
        )}
      </header>
      <main className={styles.main}>
        <RequestState error={logoutError} />
        <Suspense fallback={<RequestState loading />}>
          <Outlet />
        </Suspense>
      </main>
    </>
  );
}
