import crypto from "crypto";

import { getAppUrl } from "@/lib/app-url";

const TWITTER_AUTH_URL = "https://twitter.com/i/oauth2/authorize";
const TWITTER_TOKEN_URL = "https://api.twitter.com/2/oauth2/token";
const TWITTER_USER_URL =
  "https://api.twitter.com/2/users/me?user.fields=profile_image_url,name,username";
const TWITTER_SCOPES = "tweet.read tweet.write users.read offline.access";

type TwitterTokenResponse = {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
  token_type: string;
};

type TwitterUserResponse = {
  data: {
    id: string;
    name: string;
    username: string;
    profile_image_url?: string;
  };
};

function getRedirectUri() {
  return `${getAppUrl()}/api/oauth/twitter/callback`;
}

function getTwitterCredentials() {
  const clientId = process.env.TWITTER_CLIENT_ID;
  const clientSecret = process.env.TWITTER_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error("Twitter OAuth credentials are not configured");
  }

  return { clientId, clientSecret };
}

export function generatePkcePair() {
  const codeVerifier = crypto.randomBytes(32).toString("base64url");
  const codeChallenge = crypto
    .createHash("sha256")
    .update(codeVerifier)
    .digest("base64url");

  return { codeVerifier, codeChallenge };
}

export function getAuthorizationUrl(codeChallenge: string, state: string) {
  const { clientId } = getTwitterCredentials();

  const params = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: getRedirectUri(),
    scope: TWITTER_SCOPES,
    state,
    code_challenge: codeChallenge,
    code_challenge_method: "S256",
  });

  return `${TWITTER_AUTH_URL}?${params.toString()}`;
}

export async function exchangeCodeForToken(code: string, codeVerifier: string) {
  const { clientId, clientSecret } = getTwitterCredentials();

  const response = await fetch(TWITTER_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}`,
    },
    body: new URLSearchParams({
      code,
      grant_type: "authorization_code",
      redirect_uri: getRedirectUri(),
      code_verifier: codeVerifier,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Twitter token exchange failed: ${errorText}`);
  }

  return (await response.json()) as TwitterTokenResponse;
}

export async function fetchUserProfile(accessToken: string) {
  const response = await fetch(TWITTER_USER_URL, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Twitter profile fetch failed: ${errorText}`);
  }

  return (await response.json()) as TwitterUserResponse;
}

export function getTokenExpiresAt(expiresIn?: number) {
  if (!expiresIn) {
    return null;
  }

  return new Date(Date.now() + expiresIn * 1000);
}
