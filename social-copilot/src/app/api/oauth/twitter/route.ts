import crypto from "crypto";
import { NextResponse } from "next/server";

import { getAppUrl } from "@/lib/app-url";
import { ensureUserRecord, getUserId } from "@/lib/get-user-id";
import {
  generatePkcePair,
  getAuthorizationUrl,
} from "@/lib/oauth/twitter";

const OAUTH_COOKIE = "twitter_oauth_verifier";
const OAUTH_STATE_COOKIE = "twitter_oauth_state";

export async function GET() {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  try {
    await ensureUserRecord(userId);

    const { codeVerifier, codeChallenge } = generatePkcePair();
    const state = crypto.randomBytes(16).toString("hex");
    const authorizationUrl = getAuthorizationUrl(codeChallenge, state);

    const response = NextResponse.redirect(authorizationUrl);

    response.cookies.set(OAUTH_COOKIE, codeVerifier, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 10,
      path: "/",
    });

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
      error instanceof Error ? error.message : "Failed to start Twitter OAuth";

    return NextResponse.redirect(
      new URL(
        `/dashboard/accounts?error=${encodeURIComponent(message)}`,
        getAppUrl()
      )
    );
  }
}
