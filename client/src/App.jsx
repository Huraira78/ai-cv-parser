import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import RequestState from './components/RequestState.jsx';
import { ROUTES } from './constants/routes.js';

const Landing = lazy(() => import('./pages/Landing/Landing.jsx'));

export default function App() {
  return (
    <Suspense fallback={<RequestState loading />}>
      <Routes>
        <Route path={ROUTES.home} element={<Landing />} />
        <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
      </Routes>
    </Suspense>
  );
}
