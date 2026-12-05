import { Navigate, Outlet, useLocation } from 'react-router';
import { ROUTES } from '../constants/routes.js';
import RequestState from './RequestState.jsx';
import { useAuth } from './useAuth.js';

/** Renders child routes only for a logged-in user; otherwise sends them to login. */
export default function RequireAuth() {
  const { user, checking, error } = useAuth();
  const location = useLocation();

  if (checking || error) {
    return <RequestState loading={checking} error={error} />;
  }
  if (!user) {
    return (
      <Navigate to={ROUTES.login} replace state={{ from: location.pathname }} />
    );
  }
  return <Outlet />;
}
