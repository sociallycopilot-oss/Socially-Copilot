const LOCAL_APP_URL = "http://localhost:3000";

export function getAppUrl(): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");

  if (appUrl) {
    return appUrl;
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("NEXT_PUBLIC_APP_URL is not set");
  }

  return LOCAL_APP_URL;
}
