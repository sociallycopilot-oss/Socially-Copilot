export const PLATFORM_CHAR_LIMITS: Record<string, number> = {
  twitter: 280,
  linkedin: 3000,
  instagram: 2200,
  youtube: 5000,
  tiktok: 2200,
  facebook: 63206,
};

export function getCharacterLimit(platform: string) {
  return PLATFORM_CHAR_LIMITS[platform] ?? 2000;
}

export function getStrictestLimit(platforms: string[]) {
  if (platforms.length === 0) {
    return 280;
  }

  return Math.min(...platforms.map(getCharacterLimit));
}

export function isOverLimit(content: string, platform: string) {
  return content.length > getCharacterLimit(platform);
}
