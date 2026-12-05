import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import AuthProvider from './components/AuthProvider.jsx';
import Layout from './components/Layout.jsx';
import RequestState from './components/RequestState.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import { ROUTES } from './constants/routes.js';

const Landing = lazy(() => import('./pages/Landing/Landing.jsx'));
const Auth = lazy(() => import('./pages/Auth/Auth.jsx'));
const Profile = lazy(() => import('./pages/Profile/Profile.jsx'));

export default function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<RequestState loading />}>
        <Routes>
          <Route path={ROUTES.home} element={<Landing />} />
          <Route element={<Layout />}>
            <Route path={ROUTES.login} element={<Auth mode="login" />} />
            <Route path={ROUTES.signup} element={<Auth mode="signup" />} />
            <Route element={<RequireAuth />}>
              <Route path={ROUTES.profile} element={<Profile />} />
            </Route>
          </Route>
          <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}
