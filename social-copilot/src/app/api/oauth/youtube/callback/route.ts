import { and, eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { getAppUrl } from "@/lib/app-url";
import { getDb } from "@/db";
import { socialAccounts } from "@/db/schema";
import { ensureUserRecord, getUserId } from "@/lib/get-user-id";
import {
  exchangeCodeForTokens,
  fetchChannelInfo,
  getTokenExpiresAt,
} from "@/lib/oauth/youtube";
import { checkPlanLimit } from "@/lib/subscription";

const OAUTH_STATE_COOKIE = "youtube_oauth_state";

export async function GET(request: Request) {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const oauthError = searchParams.get("error");

  if (oauthError) {
    return NextResponse.redirect(
      new URL(
        `/dashboard/accounts?error=${encodeURIComponent(oauthError)}`,
        getAppUrl()
      )
    );
  }

  if (!code) {
    return NextResponse.redirect(
      new URL("/dashboard/accounts?error=missing_code", getAppUrl())
    );
  }

  const cookieStore = await cookies();
  const storedState = cookieStore.get(OAUTH_STATE_COOKIE)?.value;

  if (!storedState || state !== storedState) {
    return NextResponse.redirect(
      new URL("/dashboard/accounts?error=invalid_oauth_state", getAppUrl())
    );
  }

  try {
    await ensureUserRecord(userId);

    const tokens = await exchangeCodeForTokens(code);
    const channel = await fetchChannelInfo(tokens.access_token);
    const db = getDb();
    const now = new Date();
    const tokenExpiresAt = getTokenExpiresAt(tokens.expires_in);

    const accountValues = {
      userId,
      platform: "youtube",
      platformUserId: channel.channelId,
      accountName: channel.channelName,
      profileImage: channel.profileImage,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token ?? null,
      tokenExpiresAt,
      updatedAt: now,
    };

    const existing = await db
      .select({ id: socialAccounts.id })
      .from(socialAccounts)
      .where(
        and(
          eq(socialAccounts.userId, userId),
          eq(socialAccounts.platform, "youtube")
        )
      )
      .limit(1);

    if (existing.length > 0) {
      await db
        .update(socialAccounts)
        .set(accountValues)
        .where(eq(socialAccounts.id, existing[0].id));
    } else {
      const canConnect = await checkPlanLimit(userId, "accounts");

      if (!canConnect) {
        return NextResponse.redirect(
          new URL(
            `/dashboard/accounts?error=${encodeURIComponent("Free plan account limit reached. Upgrade to Pro on Billing.")}`,
            getAppUrl()
          )
        );
      }

      await db.insert(socialAccounts).values(accountValues);
    }

    const response = NextResponse.redirect(
      new URL("/dashboard/accounts?connected=youtube", getAppUrl())
    );

    response.cookies.delete(OAUTH_STATE_COOKIE);

    return response;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "YouTube OAuth callback failed";

    return NextResponse.redirect(
      new URL(
        `/dashboard/accounts?error=${encodeURIComponent(message)}`,
        getAppUrl()
      )
    );
  }
}
