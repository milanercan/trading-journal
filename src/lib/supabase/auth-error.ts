import { isAuthRetryableFetchError, type AuthError } from "@supabase/supabase-js";

// Supabase reports an unreachable server as a bare "Failed to fetch", which
// reads like a wrong password. Say what actually happened instead.
export function authErrorMessage(error: AuthError): string {
  if (isAuthRetryableFetchError(error)) {
    return "Can't reach the server right now. Check your connection and try again in a moment.";
  }
  return error.message;
}
