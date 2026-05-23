import { and, eq } from "drizzle-orm";

import { getDb } from "@/db";
import { socialAccounts } from "@/db/schema";
import { getUserId } from "@/lib/get-user-id";

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function DELETE(_request: Request, { params }: RouteParams) {
  const userId = await getUserId();

  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { id } = await params;
  const db = getDb();

  const deleted = await db
    .delete(socialAccounts)
    .where(and(eq(socialAccounts.id, id), eq(socialAccounts.userId, userId)))
    .returning({ id: socialAccounts.id });

  if (deleted.length === 0) {
    return new Response("Not found", { status: 404 });
  }

  return new Response(null, { status: 204 });
}
