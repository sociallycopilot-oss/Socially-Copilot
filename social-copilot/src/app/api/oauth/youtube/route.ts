import crypto from "crypto";
import { NextResponse } from "next/server";

import { getAppUrl } from "@/lib/app-url";
import { ensureUserRecord, getUserId } from "@/lib/get-user-id";
import { getAuthorizationUrl } from "@/lib/oauth/youtube";

const OAUTH_STATE_COOKIE = "youtube_oauth_state";

export async function GET() {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    await ensureUserRecord(userId);

    const state = crypto.randomBytes(16).toString("hex");
    const authorizationUrl = getAuthorizationUrl(state);

    const response = NextResponse.redirect(authorizationUrl);

    response.cookies.set(OAUTH_STATE_COOKIE, state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 10,
      path: "/",
    });

    return response;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to start YouTube OAuth";

    return NextResponse.redirect(
      new URL(
        `/dashboard/accounts?error=${encodeURIComponent(message)}`,
        getAppUrl()
      )
    );
  }
}
