export function isAuthBypassEnabled(): boolean {
  if (process.env.AUTH_BYPASS !== "true") {
    return false;
  }

  if (process.env.NODE_ENV === "production") {
    return process.env.AUTH_BYPASS_ALLOW_PRODUCTION === "true";
  }

  return true;
}
