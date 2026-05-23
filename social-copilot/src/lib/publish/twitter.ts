type PublishTweetResult = {
  platformPostId: string;
};

async function uploadTwitterMedia(accessToken: string, mediaUrl: string) {
  const mediaResponse = await fetch(mediaUrl);

  if (!mediaResponse.ok) {
    throw new Error("Failed to download media for Twitter upload");
  }

  const buffer = Buffer.from(await mediaResponse.arrayBuffer());
  const base64Media = buffer.toString("base64");

  const uploadResponse = await fetch(
    "https://upload.twitter.com/1.1/media/upload.json",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        media_data: base64Media,
      }),
    }
  );

  if (!uploadResponse.ok) {
    const errorText = await uploadResponse.text();
    throw new Error(`Twitter media upload failed: ${errorText}`);
  }

  const uploadData = (await uploadResponse.json()) as {
    media_id_string: string;
  };

  return uploadData.media_id_string;
}

export async function publishTweet(
  accessToken: string,
  content: string,
  mediaUrls: string[] = []
): Promise<PublishTweetResult> {
  const body: {
    text: string;
    media?: { media_ids: string[] };
  } = {
    text: content,
  };

  if (mediaUrls.length > 0) {
    const mediaIds = await Promise.all(
      mediaUrls.slice(0, 4).map((url) => uploadTwitterMedia(accessToken, url))
    );
    body.media = { media_ids: mediaIds };
  }

  const response = await fetch("https://api.x.com/2/tweets", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Twitter publish failed: ${errorText}`);
  }

  const data = (await response.json()) as {
    data: { id: string };
  };

  return {
    platformPostId: data.data.id,
  };
}
