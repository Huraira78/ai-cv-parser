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
const Upload = lazy(() => import('./pages/Upload/Upload.jsx'));
const Analysis = lazy(() => import('./pages/Analysis/Analysis.jsx'));
const Versions = lazy(() => import('./pages/Versions/Versions.jsx'));
const VersionEditor = lazy(
  () => import('./pages/VersionEditor/VersionEditor.jsx'),
);

export default function App() {
  return (
    <Suspense fallback={<RequestState loading />}>
      <Routes>
        <Route path={ROUTES.home} element={<Landing />} />
        {/* The session is only loaded for app pages, so the public landing page makes no API call. */}
        <Route
          element={
            <AuthProvider>
              <Layout />
            </AuthProvider>
          }
        >
          {/* Distinct keys so switching forms resets error and pending state. */}
          <Route
            path={ROUTES.login}
            element={<Auth key="login" mode="login" />}
          />
          <Route
            path={ROUTES.signup}
            element={<Auth key="signup" mode="signup" />}
          />
          <Route element={<RequireAuth />}>
            <Route path={ROUTES.profile} element={<Profile />} />
            <Route path={ROUTES.upload} element={<Upload />} />
            <Route path={ROUTES.analyze} element={<Analysis />} />
            <Route path={ROUTES.versions} element={<Versions />} />
            <Route path={ROUTES.version} element={<VersionEditor />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
      </Routes>
    </Suspense>
  );
}
