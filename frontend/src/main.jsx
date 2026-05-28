import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

// Main entry point of the React application, rendering the App component inside a StrictMode wrapper for highlighting potential issues in development
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
