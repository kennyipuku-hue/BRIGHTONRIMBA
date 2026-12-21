import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import './index.css';
if (import.meta.env.DEV) {
  import('./lib/supabase')
    .then(async ({ supabase }) => {
      const { data, error } = await supabase
        .from('site_settings')
        .select('site_name, youtube_channel_id')
        .single();

      console.log('SUPABASE TEST:', { data, error });
    })
    .catch((error) => {
      console.error('SUPABASE CONNECTION ERROR:', error);
    });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);