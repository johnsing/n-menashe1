// Public Supabase values. These are safe to expose because Row Level Security
// decides what the browser may read or write. Never add a service-role key here.

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";

// New projects call this the publishable key; older ones call it the anon key.
export const supabasePublicKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabasePublicKey,
);
