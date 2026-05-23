export async function sendNotification(
  to: string,
  subject: string,
  body: string
) {
  const apiKey = process.env.PLUNK_API_KEY;

  if (!apiKey) {
    console.info("[email] PLUNK_API_KEY not set — skipping:", subject, to);
    return { skipped: true };
  }

  const response = await fetch("https://api.useplunk.com/v1/track", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      event: "notification",
      email: to,
      data: { subject, body },
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to send notification email");
  }

  return { sent: true };
}
