import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import RequestState from '../../components/RequestState.jsx';
import { useAuth } from '../../components/useAuth.js';
import { pageTitle } from '../../constants/labels.js';
import { PASSWORD_MIN_LENGTH } from '../../constants/limits.js';
import { ROUTES } from '../../constants/routes.js';
import styles from './Auth.module.css';

const MODES = {
  login: {
    title: 'Log in',
    submit: 'Log in',
    pending: 'Logging in…',
    passwordAutoComplete: 'current-password',
    switchText: 'New here?',
    switchLink: { to: ROUTES.signup, label: 'Create an account' },
  },
  signup: {
    title: 'Create your account',
    submit: 'Create account',
    pending: 'Creating account…',
    passwordAutoComplete: 'new-password',
    switchText: 'Already have an account?',
    switchLink: { to: ROUTES.login, label: 'Log in' },
  },
};

/** Login and signup share one form; `mode` picks the copy and the action. */
export default function Auth({ mode }) {
  const config = MODES[mode];
  const auth = useAuth();
  const location = useLocation();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (auth.user) {
    return <Navigate to={location.state?.from ?? ROUTES.profile} replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setError('');
    setSubmitting(true);
    try {
      await auth[mode]({
        email: form.get('email'),
        password: form.get('password'),
      });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  const isSignup = mode === 'signup';

  return (
    <section className={styles.card} aria-labelledby="auth-heading">
      <title>{pageTitle(config.title)}</title>
      <h1 id="auth-heading">{config.title}</h1>
      <form className={styles.form} onSubmit={handleSubmit}>
        <label className={styles.field}>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label className={styles.field}>
          Password
          <input
            name="password"
            type="password"
            autoComplete={config.passwordAutoComplete}
            minLength={isSignup ? PASSWORD_MIN_LENGTH : undefined}
            aria-describedby={isSignup ? 'password-hint' : undefined}
            required
          />
        </label>
        {isSignup && (
          <p id="password-hint" className={styles.hint}>
            At least {PASSWORD_MIN_LENGTH} characters.
          </p>
        )}
        <RequestState error={error} />
        <button type="submit" className="button" disabled={submitting}>
          {submitting ? config.pending : config.submit}
        </button>
      </form>
      <p className={styles.switch}>
        {config.switchText}{' '}
        <Link to={config.switchLink.to}>{config.switchLink.label}</Link>
      </p>
    </section>
  );
}
