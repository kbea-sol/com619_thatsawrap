import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/fonts.css';
import './styles/variables.css';
import './styles/submit.css';
import './styles/entry-field.css';
import './styles/selection-box.css';
import './styles/auth-page.css';
import './styles/image.css';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { AuthProvider } from './api/auth/AuthContext';
import { initAppInsights, trackMetric } from './appInsights';
import { PreferencesProvider } from './api/pref/PreferenceContext';

initAppInsights();

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    {/*Allow children (the app) to access authorisation context*/}
    <AuthProvider>
      {/*Handle preferences*/}
      <PreferencesProvider>
        <App />
      </PreferencesProvider>
    </AuthProvider>
  </React.StrictMode>,
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals((metric) => {
  trackMetric(metric.name, metric.value);
});
