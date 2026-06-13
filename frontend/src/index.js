import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

console.log('FocusHub starting...');

try {
  const root = ReactDOM.createRoot(document.getElementById('root'));
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
  console.log('FocusHub mounted successfully');
} catch (error) {
  console.error('Failed to mount FocusHub:', error);
  document.getElementById('root').innerHTML = `
    <div style="display: flex; align-items: center; justify-content: center; height: 100vh; font-family: system-ui;">
      <div style="text-align: center;">
        <h1 style="font-size: 48px; margin-bottom: 16px;">⚠️</h1>
        <h2 style="font-size: 24px; color: #1e293b; margin-bottom: 8px;">Failed to Start</h2>
        <p style="color: #64748b;">${error.message}</p>
        <button onclick="location.reload()" style="margin-top: 16px; padding: 8px 16px; background: #6366f1; color: white; border: none; border-radius: 8px; cursor: pointer;">Reload</button>
      </div>
    </div>
  `;
}
