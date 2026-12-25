/*
  Backend configuration for the Rabibullah Rakib portfolio.

  SUPABASE (recommended — already used for the Eco POS):
  1. Create a project at https://supabase.com
  2. Run supabase/schema.sql in the Supabase SQL Editor.
  3. Go to Project Settings -> API and copy:
       - Project URL      -> supabaseUrl
       - anon / public key -> supabaseAnonKey
  4. Paste them below and commit. The anon key is safe to publish
     ONLY because Row Level Security (schema.sql) limits it to
     inserting leads/page views. NEVER paste the service_role key here.

  Leave both values empty to keep the current behaviour
  (contact form opens the visitor's email app).
*/
window.RAKIB_CONFIG = {
  // WhatsApp number with country code, digits only (e.g. "8801XXXXXXXXX")
  whatsapp: "8801870849615",
  supabaseUrl: "",
  supabaseAnonKey: ""
};
