import React from 'react';
import AppRouter from './routes/AppRouter';
import './index.css';

// Import test utilities for development
  if (import.meta.env.DEV) {
  import('./utils/dataSheetTest');
}

function App() {
  return <AppRouter />;
}

export default App;