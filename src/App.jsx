import React from 'react';
import AppRouter from './routes/AppRouter';
import ErrorBoundary from './components/common/ErrorBoundary';
import './index.css';

// Import test utilities for development
// if (import.meta.env.DEV) {
//   import('./utils/dataSheetTest');
// }

function App() {
  return (
    <ErrorBoundary>
      <AppRouter />
    </ErrorBoundary>
  );
}

export default App;