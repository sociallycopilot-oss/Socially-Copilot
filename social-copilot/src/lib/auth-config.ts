export function isAuthBypassEnabled(): boolean {
  return process.env.AUTH_BYPASS === "true";
}
