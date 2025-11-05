const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseApi = process.env.SUPABASE_API_KEY;

if (!supabaseUrl || !supabaseApi) {
  throw new Error("database enviromental variables are not available");
}

const supabase = createClient(supabaseUrl, supabaseApi, {
  auth: {
    authRefreshToken: true,
    persistSession: false,
  },
});


module.exports= supabase;