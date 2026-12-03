"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { getAuthCopy } from "@/features/auth/copy";
import type { PrivacyInput } from "@/features/auth/validation";
import type { Locale } from "@/lib/i18n/config";

export function PrivacyForm({
  locale,
  initial,
}: {
  locale: Locale;
  initial: PrivacyInput;
}) {
  const copy = getAuthCopy(locale);
  const [value, setValue] = useState(initial);
  const [message, setMessage] = useState<string>();
  const [pending, setPending] = useState(false);
  async function submit() {
    setPending(true);
    setMessage(undefined);
    const response = await fetch("/api/v1/me/privacy", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(value),
    });
    setPending(false);
    setMessage(response.ok ? copy.saved : copy.error);
  }
  const visibility = (
    key: "profileVisibility" | "activityVisibility",
    label: string,
  ) => (
    <label className="grid gap-2 text-sm font-semibold">
      {label}
      <select
        className="min-h-11 rounded-xl border bg-background px-3 font-normal"
        value={value[key]}
        onChange={(event) =>
          setValue({
            ...value,
            [key]: event.target.value as PrivacyInput[typeof key],
          })
        }
      >
        <option value="PUBLIC">{copy.public}</option>
        <option value="FOLLOWERS">{copy.followers}</option>
        <option value="PRIVATE">{copy.private}</option>
      </select>
    </label>
  );
  return (
    <div className="grid gap-5">
      {visibility("profileVisibility", `${copy.profile} ${copy.privacy}`)}
      {visibility("activityVisibility", `Activity ${copy.privacy}`)}
      <label className="flex items-center gap-3 text-sm font-semibold">
        <input
          checked={value.allowMentions}
          onChange={(event) =>
            setValue({ ...value, allowMentions: event.target.checked })
          }
          type="checkbox"
        />
        {copy.mentions}
      </label>
      <label className="flex items-center gap-3 text-sm font-semibold">
        <input
          checked={value.emailNotifications}
          onChange={(event) =>
            setValue({ ...value, emailNotifications: event.target.checked })
          }
          type="checkbox"
        />
        {copy.notifications}
      </label>
      {message && (
        <p aria-live="polite" className="rounded-xl bg-muted p-3 text-sm">
          {message}
        </p>
      )}
      <Button disabled={pending} onClick={submit} type="button">
        {copy.save}
      </Button>
    </div>
  );
}
