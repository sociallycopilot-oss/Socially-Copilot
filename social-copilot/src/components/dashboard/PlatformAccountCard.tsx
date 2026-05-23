"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { SocialAccount } from "@/db/schema";
import {
  getOAuthConnectPath,
  getPlatformDefinition,
  isTokenExpired,
  isTokenExpiringSoon,
  type PlatformDefinition,
} from "@/lib/platforms";

type PlatformAccountCardProps = {
  platform: PlatformDefinition;
  account?: SocialAccount;
  canConnectMore?: boolean;
};

export function PlatformAccountCard({
  platform,
  account,
  canConnectMore = true,
}: PlatformAccountCardProps) {
  const router = useRouter();
  const [isDisconnecting, setIsDisconnecting] = useState(false);
  const connected = Boolean(account);
  const expired = account ? isTokenExpired(account.tokenExpiresAt) : false;
  const expiringSoon =
    account && !expired ? isTokenExpiringSoon(account.tokenExpiresAt) : false;
  const connectPath = getOAuthConnectPath(platform.id);

  async function handleDisconnect() {
    if (!account) {
      return;
    }

    setIsDisconnecting(true);

    try {
      const response = await fetch(`/api/social-accounts/${account.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to disconnect account");
      }

      router.refresh();
    } catch {
      setIsDisconnecting(false);
    }
  }

  return (
    <Card className="rounded-xl shadow-sm">
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div>
            <CardTitle>{platform.name}</CardTitle>
            <CardDescription>
              {platform.available
                ? "Connect to publish and schedule posts."
                : "Coming soon in a future chapter."}
            </CardDescription>
          </div>
          {connected ? (
            expired ? (
              <Badge variant="destructive">Expired</Badge>
            ) : expiringSoon ? (
              <Badge variant="secondary">Expiring soon</Badge>
            ) : (
              <Badge className="bg-emerald-600 text-white hover:bg-emerald-600">
                Connected
              </Badge>
            )
          ) : (
            <Badge variant="outline">Not connected</Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {connected && account ? (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              {account.profileImage ? (
                <Image
                  src={account.profileImage}
                  alt={account.accountName ?? platform.name}
                  width={40}
                  height={40}
                  className="size-10 rounded-full object-cover"
                />
              ) : (
                <div className="flex size-10 items-center justify-center rounded-full bg-muted text-sm font-semibold">
                  {platform.name.slice(0, 1)}
                </div>
              )}
              <div>
                <p className="font-medium">{account.accountName}</p>
                <p className="text-sm text-muted-foreground">
                  {getPlatformDefinition(account.platform)?.name ?? account.platform}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {expired || expiringSoon ? (
                connectPath ? (
                  <Link
                    href={connectPath}
                    className={buttonVariants({ size: "sm" })}
                  >
                    Reconnect
                  </Link>
                ) : null
              ) : null}
              <Button
                variant="outline"
                size="sm"
                onClick={handleDisconnect}
                disabled={isDisconnecting}
              >
                {isDisconnecting ? "Disconnecting..." : "Disconnect"}
              </Button>
            </div>
          </div>
        ) : platform.available ? (
          !canConnectMore ? (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                Free plan limit reached. Upgrade to connect more accounts.
              </p>
              <Link
                href="/dashboard/billing"
                className={buttonVariants({ size: "sm" })}
              >
                Upgrade to Pro
              </Link>
            </div>
          ) : connectPath ? (
            <Link href={connectPath} className={buttonVariants({ size: "sm" })}>
              Connect
            </Link>
          ) : (
            <Button size="sm" disabled>
              Connect
            </Button>
          )
        ) : (
          <Button size="sm" disabled>
            Coming Soon
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
