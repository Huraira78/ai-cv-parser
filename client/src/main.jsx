import '@fontsource-variable/inter';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { Toaster } from 'sonner';
import App from './App.jsx';
import './index.css';

// One toaster outside the routes, so a toast survives the navigation that follows an action.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
    <Toaster
      position="top-right"
      richColors
      closeButton
      style={{ fontFamily: 'inherit' }}
    />
  </StrictMode>,
);
