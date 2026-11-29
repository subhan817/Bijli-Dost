import app from './app.js';
import { env, isGeminiConfigured, isSupabaseConfigured } from './config/env.js';

app.listen(env.port, () => {
  console.log(
    `Bijli Dost API listening on http://localhost:${env.port} | Gemini: ${
      isGeminiConfigured() ? 'configured' : 'missing'
    } | Mode: ${isSupabaseConfigured() ? 'Supabase' : 'Demo Mode'}`
  );
});
