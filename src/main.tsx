import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from "react-router-dom";
import '@fontsource-variable/cairo';
import './index.css';
import { AppRouter } from './routes/AppRouter';
import { ThemeProvider } from './common/contexts/ThemeContext';
import { ProgressProvider } from './common/contexts/ProgressContext';
import { ErrorBoundary } from './common/components/ErrorBoundary';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <HashRouter>
      <ErrorBoundary>
        <ThemeProvider>
          <ProgressProvider>
            <AppRouter />
          </ProgressProvider>
        </ThemeProvider>
      </ErrorBoundary>
    </HashRouter>
  </StrictMode>,
);
