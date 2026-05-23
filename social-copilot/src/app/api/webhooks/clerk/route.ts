import type { WebhookEvent } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { Webhook } from "svix";

import { getDb } from "@/db";
import { subscriptions, users } from "@/db/schema";

export async function POST(req: Request) {
  const webhookSecret = process.env.CLERK_WEBHOOK_SECRET;

  if (!webhookSecret) {
    return new Response("Webhook secret not configured", { status: 500 });
  }

  const headerPayload = await headers();
  const svixId = headerPayload.get("svix-id");
  const svixTimestamp = headerPayload.get("svix-timestamp");
  const svixSignature = headerPayload.get("svix-signature");

  if (!svixId || !svixTimestamp || !svixSignature) {
    return new Response("Missing svix headers", { status: 400 });
  }

  const payload = await req.json();
  const body = JSON.stringify(payload);

  const wh = new Webhook(webhookSecret);
  let event: WebhookEvent;

  try {
    event = wh.verify(body, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as WebhookEvent;
  } catch {
    return new Response("Invalid signature", { status: 400 });
  }

  const eventType = event.type;

  if (eventType === "user.created" || eventType === "user.updated") {
    const { id, email_addresses, first_name, last_name, image_url } =
      event.data;

    const email = email_addresses[0]?.email_address;

    if (!id || !email) {
      return new Response("Missing user id or email", { status: 400 });
    }

    await getDb()
      .insert(users)
      .values({
        id,
        email,
        firstName: first_name ?? null,
        lastName: last_name ?? null,
        imageUrl: image_url ?? null,
      })
      .onConflictDoUpdate({
        target: users.id,
        set: {
          email,
          firstName: first_name ?? null,
          lastName: last_name ?? null,
          imageUrl: image_url ?? null,
          updatedAt: new Date(),
        },
      });
  }

  if (eventType === "user.deleted") {
    const { id } = event.data;

    if (id) {
      await getDb().delete(users).where(eq(users.id, id));
    }
  }

  if (
    eventType === "subscription.created" ||
    eventType === "subscription.updated" ||
    eventType === "subscription.active" ||
    eventType === "subscription.pastDue"
  ) {
    const data = event.data as {
      id?: string;
      status?: string;
      payer?: { user_id?: string };
      items?: Array<{ plan?: { slug?: string; name?: string } }>;
    };

    const userId = data.payer?.user_id;
    const planSlug =
      data.items?.[0]?.plan?.slug ?? data.items?.[0]?.plan?.name ?? "free";
    const plan = planSlug.toLowerCase().includes("pro") ? "pro" : "free";

    if (userId) {
      const [existing] = await getDb()
        .select()
        .from(subscriptions)
        .where(eq(subscriptions.userId, userId))
        .limit(1);

      if (existing) {
        await getDb()
          .update(subscriptions)
          .set({
            plan,
            status: data.status ?? "active",
            updatedAt: new Date(),
          })
          .where(eq(subscriptions.userId, userId));
      } else {
        await getDb().insert(subscriptions).values({
          userId,
          plan,
          status: data.status ?? "active",
        });
      }
    }
  }

  if ((eventType as string) === "subscription.deleted") {
    const data = event.data as { payer?: { user_id?: string } };
    const userId = data.payer?.user_id;

    if (userId) {
      await getDb()
        .update(subscriptions)
        .set({ plan: "free", status: "cancelled", updatedAt: new Date() })
        .where(eq(subscriptions.userId, userId));
    }
  }

  return new Response("OK", { status: 200 });
}
