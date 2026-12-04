/** Maps Supabase Auth error codes to user-friendly messages without leaking internals. */
export function authErrorMessage(
  code: string | undefined,
  fallback = "Something went wrong. Please try again.",
): string {
  switch (code) {
    case "invalid_credentials":
      return "Incorrect email or password.";
    case "email_not_confirmed":
      return "Please confirm your email address first. Check your inbox for the verification link.";
    case "weak_password":
      return "That password is too weak. Use at least 8 characters with letters and numbers.";
    case "same_password":
      return "Choose a password different from your current one.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Too many attempts. Please wait a few minutes and try again.";
    case "signup_disabled":
      return "New registrations are currently closed.";
    case "reauthentication_needed":
      return "For security, please sign in again before changing your password.";
    case "session_not_found":
    case "session_expired":
      return "Your session has expired. Please sign in again.";
    default:
      return fallback;
  }
}

export const NOT_CONFIGURED_MESSAGE =
  "Authentication is not configured yet. Add the Supabase environment variables (see docs/SETUP.md).";
