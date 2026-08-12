import { createClient } from "@supabase/supabase-js";

// Le due chiavi arrivano dalle variabili d'ambiente (mai scritte nel codice).
// In locale stanno in .env.local, su Vercel nelle Environment Variables.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);