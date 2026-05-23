type UploadResult = {
  url: string;
  fileId: string;
  type: "image" | "video";
};

function getImageKitConfig() {
  const publicKey = process.env.IMAGEKIT_PUBLIC_KEY;
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  const urlEndpoint = process.env.IMAGEKIT_URL_ENDPOINT;

  if (!publicKey || !privateKey || !urlEndpoint) {
    throw new Error("ImageKit credentials are not configured");
  }

  return { publicKey, privateKey, urlEndpoint };
}

export async function uploadMediaFile(
  file: File
): Promise<UploadResult> {
  const { privateKey } = getImageKitConfig();
  const formData = new FormData();
  formData.append("file", file);
  formData.append("fileName", file.name);
  formData.append("useUniqueFileName", "true");

  const response = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${privateKey}:`).toString("base64")}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`ImageKit upload failed: ${errorText}`);
  }

  const data = (await response.json()) as {
    url: string;
    fileId: string;
  };

  const type = file.type.startsWith("video/") ? "video" : "image";

  return {
    url: data.url,
    fileId: data.fileId,
    type,
  };
}
