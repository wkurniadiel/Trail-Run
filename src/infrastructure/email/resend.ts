import "server-only";

import { serverEnv } from "@/lib/env/server";

export async function sendTransactionalEmail(input: {
  to: string;
  subject: string;
  text: string;
}): Promise<boolean> {
  if (!serverEnv.RESEND_API_KEY) return false;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${serverEnv.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: serverEnv.EMAIL_FROM,
      to: [input.to],
      subject: input.subject,
      text: input.text,
    }),
  });
  return response.ok;
}
