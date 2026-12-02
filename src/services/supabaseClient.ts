import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

export const hasSupabase =
  Boolean(supabaseUrl) &&
  Boolean(supabaseAnonKey) &&
  !supabaseUrl.includes("tu-proyecto");

export const supabase = hasSupabase
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export function getBookingSessionToken(): string {
  const key = "kokebarber_booking_session_token";
  try {
    let token = sessionStorage.getItem(key);
    if (!token) {
      token = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
      sessionStorage.setItem(key, token);
    }
    return token;
  } catch {
    return `sess-${Date.now()}`;
  }
}