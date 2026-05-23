import { getValidAccessToken } from "@/lib/oauth/youtube";

type PublishYouTubeResult = {
  platformPostId: string;
};

export async function publishYouTubeVideo(
  accessToken: string,
  refreshToken: string | null,
  tokenExpiresAt: Date | null,
  title: string,
  description: string,
  videoUrl: string
): Promise<PublishYouTubeResult> {
  const token = await getValidAccessToken(
    accessToken,
    refreshToken,
    tokenExpiresAt
  );

  const videoResponse = await fetch(videoUrl);

  if (!videoResponse.ok) {
    throw new Error("Failed to download video for YouTube upload");
  }

  const videoBuffer = Buffer.from(await videoResponse.arrayBuffer());
  const contentType = videoResponse.headers.get("content-type") ?? "video/*";

  const initResponse = await fetch(
    "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "X-Upload-Content-Length": String(videoBuffer.length),
        "X-Upload-Content-Type": contentType,
      },
      body: JSON.stringify({
        snippet: {
          title: title.slice(0, 100) || "Social Copilot upload",
          description,
        },
        status: { privacyStatus: "public" },
      }),
    }
  );

  if (!initResponse.ok) {
    const errorText = await initResponse.text();
    throw new Error(`YouTube upload init failed: ${errorText}`);
  }

  const uploadUrl = initResponse.headers.get("Location");

  if (!uploadUrl) {
    throw new Error("YouTube upload did not return a resumable URL");
  }

  const uploadResponse = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(videoBuffer.length),
    },
    body: videoBuffer,
  });

  if (!uploadResponse.ok) {
    const errorText = await uploadResponse.text();
    throw new Error(`YouTube video upload failed: ${errorText}`);
  }

  const data = (await uploadResponse.json()) as { id: string };

  return { platformPostId: data.id };
}
