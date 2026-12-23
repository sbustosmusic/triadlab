import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './app/App';
import { ScrollToTop } from './components/navigation/ScrollToTop';
import { LanguageProvider } from './features/settings/LanguageContext';
import { NotationProvider } from './features/settings/NotationContext';
import './styles/global.css';

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <BrowserRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <LanguageProvider>
        <NotationProvider>
          <ScrollToTop />
          <AppRoutes />
        </NotationProvider>
      </LanguageProvider>
    </BrowserRouter>
  </React.StrictMode>,
);
