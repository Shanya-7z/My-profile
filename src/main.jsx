import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles/overspray.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/glass.css';
import './styles/nav.css';
import './styles/hero.css';
import './styles/sections.css';
import './styles/music.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
import './styles/phones.css';
import './styles/tilt.css';
