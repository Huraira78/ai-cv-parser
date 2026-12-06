import { Suspense, useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import { ROUTES } from '../constants/routes.js';
import styles from './Layout.module.css';
import Logo from './Logo.jsx';
import RequestState from './RequestState.jsx';
import { useAuth } from './useAuth.js';

const NAV_LINKS = [
  { to: ROUTES.profile, label: 'Profile' },
  { to: ROUTES.upload, label: 'Upload CV' },
  { to: ROUTES.analyze, label: 'Analyse' },
  { to: ROUTES.versions, label: 'Versions' },
];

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
        <div className={styles.bar}>
          <Logo />
          {user && (
            <>
              <nav aria-label="Main" className={styles.nav}>
                {NAV_LINKS.map(({ to, label }) => (
                  <NavLink key={to} to={to} className={styles.link}>
                    {label}
                  </NavLink>
                ))}
              </nav>
              <div className={styles.account}>
                <span className={styles.avatar} aria-hidden="true">
                  {user.email[0].toUpperCase()}
                </span>
                <span className={styles.email}>{user.email}</span>
                <button
                  type="button"
                  className="button button-secondary"
                  onClick={handleLogout}
                  disabled={loggingOut}
                >
                  {loggingOut ? 'Logging out…' : 'Log out'}
                </button>
              </div>
            </>
          )}
        </div>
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
