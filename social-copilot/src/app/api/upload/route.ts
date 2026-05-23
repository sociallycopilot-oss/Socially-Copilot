import { NextResponse } from "next/server";

import { uploadMediaFile } from "@/lib/imagekit";
import { getUserId } from "@/lib/get-user-id";

export async function POST(request: Request) {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File is required" }, { status: 400 });
    }

    const uploaded = await uploadMediaFile(file);

    return NextResponse.json(uploaded);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to upload media";

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
