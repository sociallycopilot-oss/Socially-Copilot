export type PlatformDefinition = {
  id: string;
  name: string;
  available: boolean;
};

export const platformDefinitions: PlatformDefinition[] = [
  { id: "twitter", name: "X / Twitter", available: true },
  { id: "linkedin", name: "LinkedIn", available: false },
  { id: "instagram", name: "Instagram", available: false },
  { id: "youtube", name: "YouTube", available: true },
  { id: "tiktok", name: "TikTok", available: false },
  { id: "facebook", name: "Facebook", available: false },
];

export function getPlatformColor(platform: string) {
  return PLATFORM_COLORS[platform] ?? "bg-muted-foreground";
}

export const PLATFORM_COLORS: Record<string, string> = {
  twitter: "bg-blue-500",
  youtube: "bg-red-500",
  linkedin: "bg-sky-700",
  instagram: "bg-pink-500",
  tiktok: "bg-neutral-900",
  facebook: "bg-blue-600",
};

export function getPlatformDefinition(platformId: string) {
  return platformDefinitions.find((platform) => platform.id === platformId);
}

export function getOAuthConnectPath(platformId: string) {
  if (platformId === "twitter" || platformId === "youtube") {
    return `/api/oauth/${platformId}`;
  }

  return null;
}

export function isTokenExpired(tokenExpiresAt: Date | null) {
  if (!tokenExpiresAt) {
    return false;
  }

  return tokenExpiresAt.getTime() <= Date.now();
}

export function isTokenExpiringSoon(
  tokenExpiresAt: Date | null,
  days = 7
) {
  if (!tokenExpiresAt) {
    return false;
  }

  const threshold = Date.now() + days * 24 * 60 * 60 * 1000;
  return tokenExpiresAt.getTime() <= threshold;
}
