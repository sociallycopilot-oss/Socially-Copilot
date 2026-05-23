const TRANSFORM_PRESETS: Record<string, string> = {
  "remove-bg": "e-bgremove",
  retouch: "e-retouch",
  upscale: "e-upscale",
  resize: "w-800,h-600",
  crop: "fo-auto",
  blur: "e-blur-10",
  sharpen: "e-sharpen",
  grayscale: "e-grayscale",
};

export function getTransformPreset(name: string) {
  return TRANSFORM_PRESETS[name];
}

export function buildTransformUrl(baseUrl: string, transforms: string[]) {
  if (transforms.length === 0) {
    return baseUrl;
  }

  const trString = transforms.join(",");
  const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT?.replace(/\/$/, "");

  if (urlEndpoint && baseUrl.startsWith(urlEndpoint)) {
    const pathAfterEndpoint = baseUrl.slice(urlEndpoint.length);
    return `${urlEndpoint}/tr:${trString}${pathAfterEndpoint}`;
  }

  try {
    const parsed = new URL(baseUrl);
    const parts = parsed.pathname.split("/").filter(Boolean);

    if (parts.length >= 2) {
      parts.splice(1, 0, `tr:${trString}`);
      parsed.pathname = `/${parts.join("/")}`;
      return parsed.toString();
    }
  } catch {
    return baseUrl;
  }

  return baseUrl;
}

export const IMAGE_EDITOR_TOOLS = [
  { id: "remove-bg", label: "Remove Background", transform: "e-bgremove" },
  { id: "retouch", label: "Retouch", transform: "e-retouch" },
  { id: "upscale", label: "Upscale", transform: "e-upscale" },
  { id: "resize", label: "Resize 800×600", transform: "w-800,h-600" },
  { id: "crop", label: "Smart Crop", transform: "fo-auto" },
  { id: "blur", label: "Blur", transform: "e-blur-10" },
  { id: "sharpen", label: "Sharpen", transform: "e-sharpen" },
  { id: "grayscale", label: "Grayscale", transform: "e-grayscale" },
] as const;
