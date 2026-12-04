import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL ?? '') as string
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '') as string

if (!supabaseUrl || !supabaseAnonKey) {
  // Surfaced loudly instead of failing later with cryptic fetch errors.
  console.error(
    'Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY environment variables. ' +
      'Copy .env.example to .env and fill in your project values.',
  )
}

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Session persistence across reloads is handled by supabase-js via
    // localStorage; keep tokens refreshed so long sessions stay valid.
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
})
