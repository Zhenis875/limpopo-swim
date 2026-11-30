import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { App } from './App';

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// The build pre-renders the page to static HTML (fast first paint, SEO);
// the client then takes it over.
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
